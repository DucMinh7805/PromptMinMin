import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle, WarningCircle, X } from '@phosphor-icons/react';
import type { AppConfig, PromptItem, SortMode, UiStyle } from './types/prompt';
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
import { copyToClipboard, formatDateTimeNow, parseSortableDate, parseTags } from './utils/promptUtils';
import { JournalView } from './components/views/JournalView';
import { BentoView } from './components/views/BentoView';
import { EditorialView } from './components/views/EditorialView';
import type { StatItem, WorkspaceViewProps } from './components/views/viewTypes';
import { PromptFormModal } from './components/common/PromptFormModal';
import { PromptDetailModal } from './components/common/PromptDetailModal';
import { SettingsModal } from './components/SettingsModal';
import { CommandPalette } from './components/CommandPalette';

interface ToastState {
  type: 'success' | 'error';
  message: string;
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
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedOwner, setSelectedOwner] = useState('');
  const [onlyPinned, setOnlyPinned] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('pinned_first');

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detailModalId, setDetailModalId] = useState<string | null>(null);
  const [editorState, setEditorState] = useState<{
    open: boolean;
    mode: 'create' | 'edit';
    prompt?: PromptItem;
  }>({ open: false, mode: 'create' });
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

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
      })
      .catch((err) => {
        if (cancelled) return;
        setSyncError(err instanceof Error ? err.message : 'Đồng bộ thất bại.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (e.key === 'Escape') {
        if (paletteOpen) setPaletteOpen(false);
        else if (editorState.open) setEditorState({ open: false, mode: 'create' });
        else if (settingsOpen) setSettingsOpen(false);
        else if (detailModalId) setDetailModalId(null);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [paletteOpen, editorState.open, settingsOpen, detailModalId]);

  const pinnedSet = useMemo(() => new Set(pinnedIds), [pinnedIds]);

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
    const q = searchQuery.trim().toLowerCase();
    const list = prompts.filter((p) => {
      if (onlyPinned && !pinnedSet.has(p.id)) return false;
      if (selectedOwner && p.owner.trim() !== selectedOwner) return false;

      if (selectedTags.length > 0) {
        const pTags = parseTags(p.tags).map((t) => t.toLowerCase());
        const matchesAll = selectedTags.every((t) => pTags.includes(t.toLowerCase()));
        if (!matchesAll) return false;
      }

      if (q) {
        const haystack = [p.id, p.title, p.tags, p.prompt_content, p.owner]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'pinned_first') {
        const pinDiff = Number(pinnedSet.has(b.id)) - Number(pinnedSet.has(a.id));
        if (pinDiff !== 0) return pinDiff;
      }
      if (sortMode === 'title_asc') {
        return a.title.localeCompare(b.title, 'vi');
      }
      const dateDiff = parseSortableDate(b.updated_at) - parseSortableDate(a.updated_at);
      if (dateDiff !== 0) return dateDiff;
      return b.id.localeCompare(a.id);
    });
  }, [prompts, searchQuery, onlyPinned, pinnedSet, selectedOwner, selectedTags, sortMode]);

  const selectedPrompt = useMemo(() => {
    if (filteredPrompts.length === 0) return null;
    return filteredPrompts.find((p) => p.id === selectedId) || filteredPrompts[0];
  }, [filteredPrompts, selectedId]);

  const activeDetailModalPrompt = useMemo(
    () => prompts.find((p) => p.id === detailModalId) || null,
    [prompts, detailModalId]
  );

  function handleTogglePin(id: string) {
    setPinnedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      savePinnedIds(next);
      return next;
    });
  }

  function handleToggleTag(tag: string) {
    setOnlyPinned(false);
    setSelectedOwner('');
    setSelectedTags((prev) => (prev.includes(tag) ? [] : [tag]));
  }

  function handleToggleOnlyPinned() {
    setOnlyPinned((prev) => {
      const next = !prev;
      if (next) {
        setSelectedTags([]);
        setSelectedOwner('');
      }
      return next;
    });
  }

  function handleSelectOwner(owner: string) {
    setOnlyPinned(false);
    setSelectedTags([]);
    setSelectedOwner((prev) => (prev === owner ? '' : owner));
  }

  function handleSelectAll() {
    setSearchQuery('');
    setSelectedTags([]);
    setSelectedOwner('');
    setOnlyPinned(false);
  }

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
        if (detailModalId === data.id) setDetailModalId(res.prompt.id);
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
    if (detailModalId === id) setDetailModalId(null);
    showToast('success', `Đã xóa ${id}`);
  }

  function handleDuplicate(prompt: PromptItem) {
    setDetailModalId(null);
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
    lastSync,
    prompts,
    filteredPrompts,
    selectedPrompt,
    pinnedSet,
    pinnedCount,
    onlyPinned,
    selectedTags,
    selectedOwner,
    searchQuery,
    sortMode,
    tagStats,
    ownerStats,
    onSelectAll: handleSelectAll,
    onToggleOnlyPinned: handleToggleOnlyPinned,
    onToggleTag: handleToggleTag,
    onSelectOwner: handleSelectOwner,
    onSearchChange: setSearchQuery,
    onSortChange: setSortMode,
    onSelectPrompt: (item) => setSelectedId(item.id),
    onOpenDetailModal: (item) => setDetailModalId(item.id),
    onOpenCreate: () => setEditorState({ open: true, mode: 'create' }),
    onOpenEdit: (item) => setEditorState({ open: true, mode: 'edit', prompt: item }),
    onDuplicate: handleDuplicate,
    onDelete: handleDeletePrompt,
    onTogglePin: handleTogglePin,
    onCopied: (label) => showToast('success', `Đã sao chép: ${label}`),
    onSync: () => syncFromGas(config, false),
    onOpenPalette: () => setPaletteOpen(true),
    onOpenSettings: () => setSettingsOpen(true),
  };

  return (
    <div className="min-h-[100dvh] h-[100dvh] flex flex-col overflow-hidden">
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
        {uiStyle === 'journal' && <JournalView {...viewProps} />}
        {uiStyle === 'bento' && <BentoView {...viewProps} />}
        {uiStyle === 'editorial' && <EditorialView {...viewProps} />}
      </div>

      {/* Bento Detail Modal */}
      <AnimatePresence>
        {activeDetailModalPrompt && (
          <PromptDetailModal
            prompt={activeDetailModalPrompt}
            isPinned={pinnedSet.has(activeDetailModalPrompt.id)}
            onTogglePin={handleTogglePin}
            onClose={() => setDetailModalId(null)}
            onEdit={(item) => {
              setDetailModalId(null);
              setEditorState({ open: true, mode: 'edit', prompt: item });
            }}
            onDuplicate={handleDuplicate}
            onDelete={handleDeletePrompt}
            onCopied={(label) => showToast('success', `Đã sao chép: ${label}`)}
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

      {/* Settings Modal */}
      <AnimatePresence>
        {settingsOpen && (
          <SettingsModal
            config={config}
            prompts={prompts}
            lastSync={lastSync}
            onSaveConfig={(next) => {
              saveConfig(next);
              setConfig(next);
              showToast('success', 'Đã lưu cài đặt.');
              if (next.mode === 'gas' && next.gasUrl) {
                syncFromGas(next, false);
              }
            }}
            onClose={() => setSettingsOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Command Palette */}
      <CommandPalette
        open={paletteOpen}
        prompts={prompts}
        uiStyle={uiStyle}
        canSync={config.mode === 'gas' && Boolean(config.gasUrl)}
        onClose={() => setPaletteOpen(false)}
        onSelectPrompt={(item) => {
          if (!filteredPrompts.some((p) => p.id === item.id)) {
            handleSelectAll();
          }
          setSelectedId(item.id);
          if (uiStyle === 'bento') setDetailModalId(item.id);
        }}
        onCopyPrompt={async (item) => {
          const ok = await copyToClipboard(item.prompt_content);
          showToast(
            ok ? 'success' : 'error',
            ok ? `Đã sao chép: ${item.title || item.id}` : 'Trình duyệt chặn truy cập clipboard.'
          );
        }}
        onCreatePrompt={() => setEditorState({ open: true, mode: 'create' })}
        onSync={() => syncFromGas(config, false)}
        onChangeStyle={handleChangeStyle}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 460, damping: 34 }}
            className={`fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-2.5 rounded-2xl shadow-lg border text-xs font-semibold ${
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
