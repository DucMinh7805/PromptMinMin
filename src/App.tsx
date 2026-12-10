import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle, WarningCircle, X } from '@phosphor-icons/react';
import type { AppConfig, PromptItem, SortMode, TaskGroup, UiStyle } from './types/prompt';
import {
  createPromptInGas,
  deletePromptInGas,
  fetchPromptsFromGas,
  loadCachedPrompts,
  loadConfig,
  loadLastSync,
  loadPinnedIds,
  loadUiStyle,
  saveCachedPrompts,
  saveConfig,
  saveLastSync,
  savePinnedIds,
  saveUiStyle,
  updatePromptInGas,
} from './services/gasApi';
import {
  TASK_GROUPS,
  buildShareUrl,
  copyToClipboard,
  formatDateTimeNow,
  getPromptMeta,
  hasPromptVariables,
  matchesPromptSearch,
  parseSortableDate,
  parseTags,
} from './utils/promptUtils';
import { JournalView } from './components/views/JournalView';
import { BentoView } from './components/views/BentoView';
import { EditorialView } from './components/views/EditorialView';
import type { StatItem, TaskGroupStat, WorkspaceViewProps } from './components/views/viewTypes';
import { PromptFormModal } from './components/common/PromptFormModal';
import { PromptDetailModal } from './components/common/PromptDetailModal';
import { ManagementModal } from './components/common/ManagementModal';
import { ManualCopyModal } from './components/common/ManualCopyModal';
import { CommandPalette } from './components/CommandPalette';

interface ToastState {
  type: 'success' | 'error';
  message: string;
}

const DEFAULT_PAGE_TITLE = 'Kho Prompt Y Khoa · Tìm, điền & sao chép nhanh';
const DEFAULT_PAGE_DESC =
  'Thư viện prompt Y khoa gọn nhẹ: soạn bài Notion, đi lâm sàng, học AVCN, đọc điện tâm đồ (ECG) và tạo quiz ôn thi.';

function updateHeadMeta(title: string, description: string) {
  document.title = title;
  const selectors = [
    ['meta[name="description"]', description],
    ['meta[property="og:title"]', title],
    ['meta[property="og:description"]', description],
    ['meta[name="twitter:title"]', title],
    ['meta[name="twitter:description"]', description],
  ] as const;

  for (const [selector, content] of selectors) {
    const el = document.querySelector(selector);
    if (el) el.setAttribute('content', content);
  }
}

function getInitialPromptParam(): string | null {
  try {
    const param = new URLSearchParams(window.location.search).get('prompt');
    return param ? param.trim() : null;
  } catch {
    return null;
  }
}

export function App() {
  const [uiStyle, setUiStyle] = useState<UiStyle>(() => loadUiStyle());
  const [config, setConfig] = useState<AppConfig>(() => loadConfig());
  const [prompts, setPrompts] = useState<PromptItem[]>(() => loadCachedPrompts());
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => loadPinnedIds());
  const [lastSync, setLastSync] = useState<string>(() => loadLastSync());

  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState('');
  const [toast, setToast] = useState<ToastState | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTaskGroup, setSelectedTaskGroup] = useState<TaskGroup | null>(null);
  const [onlyRecommended, setOnlyRecommended] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedOwner, setSelectedOwner] = useState('');
  const [onlyPinned, setOnlyPinned] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('pinned_first');

  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const param = getInitialPromptParam();
    if (!param) return null;
    const cached = loadCachedPrompts();
    const matched = cached.find((p) => p.id.toLowerCase() === param.toLowerCase());
    return matched ? matched.id : null;
  });
  const [detailModalState, setDetailModalState] = useState<{
    id: string;
    focusVariables?: boolean;
  } | null>(() => {
    const param = getInitialPromptParam();
    if (!param) return null;
    const cached = loadCachedPrompts();
    const matched = cached.find((p) => p.id.toLowerCase() === param.toLowerCase());
    return matched ? { id: matched.id, focusVariables: false } : null;
  });
  const [editorState, setEditorState] = useState<{
    open: boolean;
    mode: 'create' | 'edit';
    prompt?: PromptItem;
  }>({ open: false, mode: 'create' });
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [managementOpen, setManagementOpen] = useState(false);
  const [manualCopyState, setManualCopyState] = useState<{
    text: string;
    label: string;
  } | null>(null);

  const showToast = useCallback((type: ToastState['type'], message: string) => {
    setToast({ type, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleChangeStyle = useCallback((nextStyle: UiStyle) => {
    setUiStyle(nextStyle);
    saveUiStyle(nextStyle);
  }, []);

  const syncFromGas = useCallback(
    async (activeConfig: AppConfig, silent = false) => {
      if (activeConfig.mode !== 'gas' || !activeConfig.gasUrl) return;
      setSyncing(true);
      setSyncError('');
      try {
        const res = await fetchPromptsFromGas(activeConfig.gasUrl, activeConfig.passcode);
        setPrompts(res.prompts);
        saveCachedPrompts(res.prompts);
        const ts = res.syncedAt || formatDateTimeNow();
        setLastSync(ts);
        saveLastSync(ts);
        if (!silent) {
          showToast('success', `Đã đồng bộ ${res.prompts.length} prompt từ Sheet`);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Đồng bộ thất bại.';
        setSyncError(msg);
        if (!silent) showToast('error', msg);
      } finally {
        setSyncing(false);
      }
    },
    [showToast]
  );

  const initialConfigRef = useRef(config);
  const initialShareParamRef = useRef(getInitialPromptParam());
  useEffect(() => {
    const saved = initialConfigRef.current;
    if (saved.mode !== 'gas' || !saved.gasUrl) return;
    let cancelled = false;
    fetchPromptsFromGas(saved.gasUrl, saved.passcode)
      .then((res) => {
        if (cancelled) return;
        setPrompts(res.prompts);
        saveCachedPrompts(res.prompts);
        const ts = res.syncedAt || formatDateTimeNow();
        setLastSync(ts);
        saveLastSync(ts);
        setSyncError('');

        const shareParam = initialShareParamRef.current;
        if (shareParam) {
          initialShareParamRef.current = null;
          const matched = res.prompts.find(
            (p) => p.id.toLowerCase() === shareParam.toLowerCase()
          );
          if (matched) {
            setSelectedId(matched.id);
            setDetailModalState({ id: matched.id, focusVariables: false });
          }
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setSyncError(err instanceof Error ? err.message : 'Đồng bộ thất bại.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const openDetailModal = useCallback(
    (prompt: PromptItem, options?: { focusVariables?: boolean }) => {
      setSelectedId(prompt.id);
      setDetailModalState({ id: prompt.id, focusVariables: options?.focusVariables });
      try {
        const currentParam = new URLSearchParams(window.location.search).get('prompt');
        const nextUrl = buildShareUrl(prompt.id);
        if (currentParam === prompt.id) {
          window.history.replaceState({ promptId: prompt.id }, '', nextUrl);
        } else {
          window.history.pushState({ promptId: prompt.id }, '', nextUrl);
        }
      } catch {
        // Ignore history errors
      }
    },
    []
  );

  const closeDetailModal = useCallback(() => {
    setDetailModalState(null);
    try {
      const currentParam = new URLSearchParams(window.location.search).get('prompt');
      if (currentParam !== null) {
        window.history.replaceState(null, '', window.location.pathname);
      }
    } catch {
      // Ignore history errors
    }
  }, []);

  useEffect(() => {
    function onPopState() {
      const nextParam = getInitialPromptParam();
      if (!nextParam) {
        setDetailModalState(null);
        return;
      }
      const matched = prompts.find((p) => p.id.toLowerCase() === nextParam.toLowerCase());
      if (matched) {
        setSelectedId(matched.id);
        setDetailModalState({ id: matched.id, focusVariables: false });
      }
    }
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [prompts]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (e.key === 'Escape') {
        if (manualCopyState) setManualCopyState(null);
        else if (paletteOpen) setPaletteOpen(false);
        else if (editorState.open) setEditorState({ open: false, mode: 'create' });
        else if (managementOpen) setManagementOpen(false);
        else if (detailModalState) closeDetailModal();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    manualCopyState,
    paletteOpen,
    editorState.open,
    managementOpen,
    detailModalState,
    closeDetailModal,
  ]);

  const pinnedSet = useMemo(() => new Set(pinnedIds), [pinnedIds]);

  const taskGroupStats: TaskGroupStat[] = useMemo(() => {
    const counts = new Map<TaskGroup, number>();
    for (const g of TASK_GROUPS) counts.set(g, 0);
    for (const p of prompts) {
      const meta = getPromptMeta(p);
      for (const g of meta.taskGroups) {
        counts.set(g, (counts.get(g) || 0) + 1);
      }
    }
    return TASK_GROUPS.map((name) => ({ name, count: counts.get(name) || 0 }));
  }, [prompts]);

  const recommendedCount = useMemo(
    () => prompts.filter((p) => getPromptMeta(p).status === 'recommended').length,
    [prompts]
  );

  const tagStats: StatItem[] = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of prompts) {
      for (const tag of parseTags(p.tags)) {
        counts.set(tag, (counts.get(tag) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [prompts]);

  const ownerStats: StatItem[] = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of prompts) {
      const owner = (p.owner || '').trim();
      if (!owner) continue;
      counts.set(owner, (counts.get(owner) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [prompts]);

  const filteredPrompts = useMemo(() => {
    const list = prompts.filter((p) => {
      const meta = getPromptMeta(p);
      if (onlyPinned && !pinnedSet.has(p.id)) return false;
      if (onlyRecommended && meta.status !== 'recommended') return false;
      if (selectedTaskGroup && !meta.taskGroups.includes(selectedTaskGroup)) return false;
      if (selectedOwner && p.owner.trim() !== selectedOwner) return false;

      if (selectedTags.length > 0) {
        const pTags = parseTags(p.tags).map((t) => t.toLowerCase());
        const matchesAll = selectedTags.every((t) => pTags.includes(t.toLowerCase()));
        if (!matchesAll) return false;
      }

      if (searchQuery.trim() && !matchesPromptSearch(p, searchQuery)) {
        return false;
      }

      return true;
    });

    const statusScore = (p: PromptItem) => {
      const meta = getPromptMeta(p);
      if (meta.status === 'recommended') return 3;
      if (meta.status === 'legacy') return 0;
      return meta.isGeneralNonCore ? 1 : 2;
    };

    return [...list].sort((a, b) => {
      if (sortMode === 'pinned_first') {
        const pinDiff = Number(pinnedSet.has(b.id)) - Number(pinnedSet.has(a.id));
        if (pinDiff !== 0) return pinDiff;

        const rankDiff = statusScore(b) - statusScore(a);
        if (rankDiff !== 0) return rankDiff;
      }
      if (sortMode === 'title_asc') {
        return a.title.localeCompare(b.title, 'vi');
      }
      const dateDiff = parseSortableDate(b.updated_at) - parseSortableDate(a.updated_at);
      if (dateDiff !== 0) return dateDiff;
      return b.id.localeCompare(a.id);
    });
  }, [
    prompts,
    searchQuery,
    onlyPinned,
    onlyRecommended,
    selectedTaskGroup,
    pinnedSet,
    selectedOwner,
    selectedTags,
    sortMode,
  ]);

  const selectedPrompt = useMemo(() => {
    if (filteredPrompts.length === 0) return null;
    return filteredPrompts.find((p) => p.id === selectedId) || filteredPrompts[0];
  }, [filteredPrompts, selectedId]);

  const activeDetailModalPrompt = useMemo(
    () => (detailModalState ? prompts.find((p) => p.id === detailModalState.id) || null : null),
    [prompts, detailModalState]
  );

  // Sync page title & meta tags when viewing a specific prompt
  useEffect(() => {
    if (activeDetailModalPrompt) {
      const meta = getPromptMeta(activeDetailModalPrompt);
      updateHeadMeta(
        `${activeDetailModalPrompt.title} · Kho Prompt Y Khoa`,
        meta.purpose
      );
    } else {
      updateHeadMeta(DEFAULT_PAGE_TITLE, DEFAULT_PAGE_DESC);
    }
  }, [activeDetailModalPrompt]);

  function handleTogglePin(id: string) {
    setPinnedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      savePinnedIds(next);
      return next;
    });
  }

  function handleToggleTag(tag: string) {
    setOnlyPinned(false);
    setOnlyRecommended(false);
    setSelectedTaskGroup(null);
    setSelectedOwner('');
    setSelectedTags((prev) => (prev.includes(tag) ? [] : [tag]));
  }

  function handleToggleOnlyPinned() {
    setOnlyPinned((prev) => {
      const next = !prev;
      if (next) {
        setOnlyRecommended(false);
        setSelectedTaskGroup(null);
        setSelectedTags([]);
        setSelectedOwner('');
      }
      return next;
    });
  }

  function handleToggleOnlyRecommended() {
    setOnlyRecommended((prev) => {
      const next = !prev;
      if (next) {
        setOnlyPinned(false);
        setSelectedTaskGroup(null);
        setSelectedTags([]);
        setSelectedOwner('');
      }
      return next;
    });
  }

  function handleSelectTaskGroup(group: TaskGroup | null) {
    setOnlyPinned(false);
    setOnlyRecommended(false);
    setSelectedTags([]);
    setSelectedOwner('');
    setSelectedTaskGroup(group);
  }

  function handleSelectOwner(owner: string) {
    setOnlyPinned(false);
    setOnlyRecommended(false);
    setSelectedTaskGroup(null);
    setSelectedTags([]);
    setSelectedOwner((prev) => (prev === owner ? '' : owner));
  }

  function handleSelectAll() {
    setSearchQuery('');
    setSelectedTaskGroup(null);
    setOnlyRecommended(false);
    setSelectedTags([]);
    setSelectedOwner('');
    setOnlyPinned(false);
  }

  const handleSharePrompt = useCallback(
    async (prompt: PromptItem) => {
      const shareUrl = buildShareUrl(prompt.id);
      const meta = getPromptMeta(prompt);
      const isMobileUa =
        typeof navigator !== 'undefined' &&
        /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);

      if (isMobileUa && typeof navigator.share === 'function') {
        try {
          await navigator.share({
            title: prompt.title || 'Kho Prompt Y Khoa',
            text: meta.purpose,
            url: shareUrl,
          });
          return;
        } catch (err) {
          if (err instanceof Error && err.name === 'AbortError') return;
        }
      }

      const ok = await copyToClipboard(shareUrl);
      if (ok) {
        showToast('success', `Đã sao chép link chia sẻ (${prompt.id})`);
      } else {
        setManualCopyState({
          text: shareUrl,
          label: `Link chia sẻ: ${prompt.title || prompt.id}`,
        });
      }
    },
    [showToast]
  );

  async function handleSavePrompt(data: {
    id?: string;
    title: string;
    tags: string;
    prompt_content: string;
    owner: string;
    variables?: string;
  }) {
    if (config.mode === 'gas') {
      if (data.id) {
        const existing = prompts.find((p) => p.id === data.id);
        const res = await updatePromptInGas(config.gasUrl, config.passcode, {
          id: data.id,
          title: data.title,
          tags: data.tags,
          prompt_content: data.prompt_content,
          owner: data.owner,
          updated_at: existing?.updated_at || '',
          variables: data.variables || '',
        });
        setPrompts((prev) => {
          const next = prev.map((p) => (p.id === data.id ? res.prompt : p));
          saveCachedPrompts(next);
          return next;
        });
        setSelectedId(res.prompt.id);
        if (res.syncedAt) {
          setLastSync(res.syncedAt);
          saveLastSync(res.syncedAt);
        }
        showToast('success', `Đã cập nhật ${res.prompt.id} lên Sheet`);
      } else {
        const res = await createPromptInGas(config.gasUrl, config.passcode, {
          title: data.title,
          tags: data.tags,
          prompt_content: data.prompt_content,
          owner: data.owner,
          variables: data.variables || '',
        });
        setPrompts((prev) => {
          const next = [res.prompt, ...prev];
          saveCachedPrompts(next);
          return next;
        });
        setSelectedId(res.prompt.id);
        if (res.syncedAt) {
          setLastSync(res.syncedAt);
          saveLastSync(res.syncedAt);
        }
        showToast('success', `Đã lưu ${res.prompt.id} vào Sheet`);
      }
      return;
    }

    const now = formatDateTimeNow();
    if (data.id) {
      setPrompts((prev) => {
        const next = prev.map((p) =>
          p.id === data.id
            ? {
                ...p,
                title: data.title,
                tags: data.tags,
                prompt_content: data.prompt_content,
                owner: data.owner,
                updated_at: now,
                variables: data.variables || '',
              }
            : p
        );
        saveCachedPrompts(next);
        return next;
      });
      setSelectedId(data.id);
      showToast('success', `Đã cập nhật ${data.id}`);
    } else {
      const nextNum =
        prompts.reduce((max, p) => {
          const m = p.id.match(/^PRM-(\d+)$/i);
          return m ? Math.max(max, parseInt(m[1], 10)) : max;
        }, 0) + 1;
      const newPrompt: PromptItem = {
        id: `PRM-${String(nextNum).padStart(3, '0')}`,
        title: data.title,
        tags: data.tags,
        prompt_content: data.prompt_content,
        owner: data.owner,
        updated_at: now,
        variables: data.variables || '',
      };
      setPrompts((prev) => {
        const next = [newPrompt, ...prev];
        saveCachedPrompts(next);
        return next;
      });
      setSelectedId(newPrompt.id);
      showToast('success', `Đã lưu ${newPrompt.id}`);
    }
  }

  async function handleDeletePrompt(id: string) {
    if (config.mode === 'gas') {
      const res = await deletePromptInGas(config.gasUrl, config.passcode, id);
      if (res.syncedAt) {
        setLastSync(res.syncedAt);
        saveLastSync(res.syncedAt);
      }
    }
    const nextPrompts = prompts.filter((p) => p.id !== id);
    setPrompts(nextPrompts);
    saveCachedPrompts(nextPrompts);
    setPinnedIds((prev) => {
      const next = prev.filter((x) => x !== id);
      savePinnedIds(next);
      return next;
    });
    if (selectedId === id) setSelectedId(null);
    if (detailModalState?.id === id) closeDetailModal();
    showToast('success', `Đã xóa ${id}`);
  }

  function handleDuplicate(prompt: PromptItem) {
    setEditorState({
      open: true,
      mode: 'create',
      prompt: {
        ...prompt,
        id: '',
        title: `${prompt.title} (Bản sao)`,
        owner: config.ownerName || prompt.owner,
      },
    });
  }

  const pinnedCount = pinnedIds.filter((id) => prompts.some((p) => p.id === id)).length;

  const viewProps: WorkspaceViewProps = {
    uiStyle,
    onChangeStyle: handleChangeStyle,
    config,
    syncing,
    prompts,
    filteredPrompts,
    selectedPrompt,
    pinnedSet,
    pinnedCount,
    recommendedCount,
    onlyPinned,
    onlyRecommended,
    selectedTaskGroup,
    selectedTags,
    selectedOwner,
    searchQuery,
    sortMode,
    taskGroupStats,
    tagStats,
    ownerStats,
    detailModalOpen: Boolean(activeDetailModalPrompt),
    onSelectAll: handleSelectAll,
    onToggleOnlyPinned: handleToggleOnlyPinned,
    onToggleOnlyRecommended: handleToggleOnlyRecommended,
    onSelectTaskGroup: handleSelectTaskGroup,
    onToggleTag: handleToggleTag,
    onSelectOwner: handleSelectOwner,
    onSearchChange: setSearchQuery,
    onSortChange: setSortMode,
    onSelectPrompt: (item) => setSelectedId(item.id),
    onOpenDetailModal: openDetailModal,
    onSharePrompt: handleSharePrompt,
    onTogglePin: handleTogglePin,
    onCopied: (label) => showToast('success', `Đã sao chép: ${label}`),
    onCopyBlocked: (text, label) => setManualCopyState({ text, label }),
    onOpenPalette: () => setPaletteOpen(true),
    onOpenManagement: () => setManagementOpen(true),
  };

  return (
    <div className="min-h-[100dvh] h-[100dvh] w-full max-w-[100vw] flex flex-col overflow-hidden">
      {syncError && (
        <div className="shrink-0 bg-[#FFE4EA] border-b border-[#FECDD6] px-4 py-1.5 flex items-center justify-between text-xs text-[#BE123C]">
          <span className="inline-flex items-center gap-2">
            <WarningCircle size={14} />
            {syncError}
          </span>
          <button
            type="button"
            onClick={() => setSyncError('')}
            aria-label="Đóng"
            className="cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="flex-1 min-h-0 overflow-hidden">
        {uiStyle === 'bento' && <BentoView {...viewProps} />}
        {uiStyle === 'journal' && <JournalView {...viewProps} />}
        {uiStyle === 'editorial' && <EditorialView {...viewProps} />}
      </div>

      {/* Prompt Detail & Fill Modal */}
      <AnimatePresence>
        {activeDetailModalPrompt && (
          <PromptDetailModal
            prompt={activeDetailModalPrompt}
            focusVariables={detailModalState?.focusVariables}
            isPinned={pinnedSet.has(activeDetailModalPrompt.id)}
            onTogglePin={handleTogglePin}
            onSwitchPrompt={(targetId) => {
              const found = prompts.find((p) => p.id === targetId);
              if (found) openDetailModal(found);
            }}
            onShare={handleSharePrompt}
            onClose={closeDetailModal}
            onCopied={(label) => showToast('success', `Đã sao chép: ${label}`)}
            onCopyBlocked={(text, label) => setManualCopyState({ text, label })}
          />
        )}
      </AnimatePresence>

      {/* Management Area (Create / Edit / Duplicate / Delete / Sync / Settings / Backup) */}
      <AnimatePresence>
        {managementOpen && (
          <ManagementModal
            config={config}
            prompts={prompts}
            syncing={syncing}
            lastSync={lastSync}
            onSync={() => syncFromGas(config, false)}
            onOpenCreate={() => setEditorState({ open: true, mode: 'create' })}
            onOpenEdit={(item) => setEditorState({ open: true, mode: 'edit', prompt: item })}
            onDuplicate={handleDuplicate}
            onDelete={handleDeletePrompt}
            onSaveConfig={(next) => {
              saveConfig(next);
              setConfig(next);
              showToast('success', 'Đã lưu cài đặt.');
              if (next.mode === 'gas' && next.gasUrl) {
                syncFromGas(next, false);
              }
            }}
            onClose={() => setManagementOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Create / Edit Modal */}
      <AnimatePresence>
        {editorState.open && (
          <PromptFormModal
            mode={editorState.mode}
            initialPrompt={editorState.prompt}
            defaultOwner={config.ownerName}
            existingTags={tagStats.map((t) => t.name)}
            onClose={() => setEditorState({ open: false, mode: 'create' })}
            onSave={handleSavePrompt}
          />
        )}
      </AnimatePresence>

      {/* Manual Copy Fallback Modal when Clipboard is Blocked */}
      <AnimatePresence>
        {manualCopyState && (
          <ManualCopyModal
            label={manualCopyState.label}
            text={manualCopyState.text}
            onSuccess={(label) => showToast('success', `Đã sao chép: ${label}`)}
            onClose={() => setManualCopyState(null)}
          />
        )}
      </AnimatePresence>

      {/* Command Palette */}
      <CommandPalette
        open={paletteOpen}
        prompts={prompts}
        uiStyle={uiStyle}
        onClose={() => setPaletteOpen(false)}
        onSelectPrompt={(item, options) => {
          setSelectedId(item.id);
          if (uiStyle === 'bento' || options?.focusVariables) {
            openDetailModal(item, options);
          }
        }}
        onCopyPrompt={async (item) => {
          if (hasPromptVariables(item)) {
            openDetailModal(item, { focusVariables: true });
            return;
          }
          const ok = await copyToClipboard(item.prompt_content);
          if (ok) {
            showToast('success', `Đã sao chép: ${item.title || item.id}`);
          } else {
            setManualCopyState({
              text: item.prompt_content,
              label: item.title || item.id,
            });
          }
        }}
        onChangeStyle={handleChangeStyle}
        onOpenManagement={() => setManagementOpen(true)}
      />

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 460, damping: 34 }}
            className={`fixed bottom-4 right-4 z-[70] flex items-center gap-2 px-4 py-2.5 rounded-2xl shadow-lg border text-xs font-semibold ${
              toast.type === 'success'
                ? 'bg-[#2B2523] text-white border-[#3F3633]'
                : 'bg-[#FFE4EA] text-[#9F1239] border-[#FECDD6]'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle size={16} weight="fill" className="text-[#FB7185] shrink-0" />
            ) : (
              <WarningCircle size={16} className="shrink-0" />
            )}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
