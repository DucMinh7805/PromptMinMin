import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowsClockwise,
  BookOpenText,
  Check,
  CopySimple,
  GearSix,
  KeyReturn,
  MagnifyingGlass,
  Notebook,
  Plus,
  SquaresFour,
} from '@phosphor-icons/react';
import type { PromptItem, UiStyle } from '../types/prompt';
import { parseTags } from '../utils/promptUtils';

interface CommandPaletteProps {
  open: boolean;
  prompts: PromptItem[];
  uiStyle: UiStyle;
  canSync: boolean;
  onClose: () => void;
  onSelectPrompt: (prompt: PromptItem) => void;
  onCopyPrompt: (prompt: PromptItem) => void;
  onCreatePrompt: () => void;
  onSync: () => void;
  onChangeStyle: (style: UiStyle) => void;
  onOpenSettings: () => void;
}

type PaletteEntry =
  | { kind: 'prompt'; id: string; prompt: PromptItem }
  | {
      kind: 'action';
      id: string;
      label: string;
      hint: string;
      run: () => void;
      icon: 'create' | 'sync' | 'journal' | 'bento' | 'editorial' | 'settings';
    };

export function CommandPalette(props: CommandPaletteProps) {
  return (
    <AnimatePresence>
      {props.open && <CommandPaletteDialog {...props} />}
    </AnimatePresence>
  );
}

function CommandPaletteDialog({
  prompts,
  uiStyle,
  canSync,
  onClose,
  onSelectPrompt,
  onCopyPrompt,
  onCreatePrompt,
  onSync,
  onChangeStyle,
  onOpenSettings,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const entries: PaletteEntry[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    const actions: PaletteEntry[] = [
      {
        kind: 'action',
        id: 'act-create',
        label: 'Tạo Prompt mới',
        hint: 'Mở khung soạn prompt',
        icon: 'create',
        run: () => {
          onClose();
          onCreatePrompt();
        },
      },
      ...(canSync
        ? [
            {
              kind: 'action' as const,
              id: 'act-sync',
              label: 'Đồng bộ từ Google Sheet',
              hint: 'Cập nhật dữ liệu',
              icon: 'sync' as const,
              run: () => {
                onClose();
                onSync();
              },
            },
          ]
        : []),
      ...(uiStyle !== 'journal'
        ? [
            {
              kind: 'action' as const,
              id: 'act-journal',
              label: 'Đổi sang giao diện Sổ tay Kem & San hô',
              hint: 'Mẫu 1',
              icon: 'journal' as const,
              run: () => {
                onChangeStyle('journal');
                onClose();
              },
            },
          ]
        : []),
      ...(uiStyle !== 'bento'
        ? [
            {
              kind: 'action' as const,
              id: 'act-bento',
              label: 'Đổi sang giao diện Bento Sticker',
              hint: 'Mẫu 2',
              icon: 'bento' as const,
              run: () => {
                onChangeStyle('bento');
                onClose();
              },
            },
          ]
        : []),
      ...(uiStyle !== 'editorial'
        ? [
            {
              kind: 'action' as const,
              id: 'act-editorial',
              label: 'Đổi sang giao diện Tạp chí Y học',
              hint: 'Mẫu 3',
              icon: 'editorial' as const,
              run: () => {
                onChangeStyle('editorial');
                onClose();
              },
            },
          ]
        : []),
      {
        kind: 'action',
        id: 'act-settings',
        label: 'Cài đặt kết nối Sheet & Backup',
        hint: 'GAS URL / Export',
        icon: 'settings',
        run: () => {
          onClose();
          onOpenSettings();
        },
      },
    ];

    const matchedPrompts: PaletteEntry[] = prompts
      .filter((p) => {
        if (!q) return true;
        return [p.id, p.title, p.tags, p.prompt_content, p.owner]
          .join(' ')
          .toLowerCase()
          .includes(q);
      })
      .slice(0, 12)
      .map((p) => ({ kind: 'prompt', id: p.id, prompt: p }));

    const matchedActions = q
      ? actions.filter((a) =>
          (a.kind === 'action' ? `${a.label} ${a.hint}` : '').toLowerCase().includes(q)
        )
      : actions;

    return [...matchedPrompts, ...matchedActions];
  }, [
    query,
    prompts,
    uiStyle,
    canSync,
    onClose,
    onCreatePrompt,
    onSync,
    onChangeStyle,
    onOpenSettings,
  ]);

  const safeIndex = entries.length > 0 ? Math.min(activeIndex, entries.length - 1) : 0;

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (entries.length ? (prev + 1) % entries.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        entries.length ? (prev - 1 + entries.length) % entries.length : 0
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = entries[safeIndex];
      if (!target) return;
      if (target.kind === 'action') {
        target.run();
      } else if (e.ctrlKey || e.metaKey) {
        onCopyPrompt(target.prompt);
        setCopiedId(target.id);
        setTimeout(() => onClose(), 260);
      } else {
        onSelectPrompt(target.prompt);
        onClose();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center pt-[13vh] px-4 bg-[#2B2523]/30 backdrop-blur-[2px]"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: -8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: -6 }}
        transition={{ type: 'spring', stiffness: 460, damping: 35 }}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        className="w-full max-w-xl rounded-2xl border border-[#E7DDD5] bg-[#FFFDFB] shadow-[0_20px_50px_rgba(43,37,35,0.18)] overflow-hidden"
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#F1E8E1]">
          <MagnifyingGlass size={17} className="text-[#E11D48] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Tìm nhanh prompt, chuyên khoa hoặc đổi phong cách..."
            className="flex-1 bg-transparent text-sm text-[#2B2523] placeholder:text-[#9B8E86] focus:outline-none"
          />
          <kbd className="px-1.5 py-0.5 text-[10px] font-mono rounded border border-[#E7DDD5] text-[#8A7E77]">
            ESC
          </kbd>
        </div>

        <div className="max-h-[52vh] overflow-y-auto p-1.5 space-y-0.5">
          {entries.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#8A7E77]">
              Không tìm thấy kết quả cho “{query}”
            </div>
          ) : (
            entries.map((entry, idx) => {
              const isActive = idx === safeIndex;
              if (entry.kind === 'prompt') {
                const tags = parseTags(entry.prompt.tags);
                return (
                  <div
                    key={entry.id}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      onSelectPrompt(entry.prompt);
                      onClose();
                    }}
                    className="relative flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl cursor-pointer"
                  >
                    {isActive && (
                      <motion.div
                        layoutId="cmdRow"
                        transition={{ type: 'spring', stiffness: 500, damping: 36 }}
                        className="absolute inset-0 rounded-xl bg-[#FFE4EA]/65"
                      />
                    )}
                    <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                      <Notebook
                        size={15}
                        className={isActive ? 'text-[#E11D48] shrink-0' : 'text-[#8A7E77] shrink-0'}
                      />
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold text-[#2B2523] truncate">
                          {entry.prompt.title || '(Chưa đặt tên)'}
                        </div>
                        {tags.length > 0 && (
                          <div className="text-[11px] text-[#8A7E77] truncate">
                            {tags.join(' · ')}
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCopyPrompt(entry.prompt);
                        setCopiedId(entry.id);
                        setTimeout(() => setCopiedId(null), 900);
                      }}
                      aria-label="Copy nhanh"
                      className="relative z-10 p-1.5 rounded-lg text-[#7A6F68] hover:text-[#E11D48] hover:bg-white cursor-pointer"
                    >
                      {copiedId === entry.id ? (
                        <Check size={14} weight="bold" className="text-[#2563EB]" />
                      ) : (
                        <CopySimple size={14} />
                      )}
                    </button>
                  </div>
                );
              }

              return (
                <div
                  key={entry.id}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={entry.run}
                  className="relative flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl cursor-pointer"
                >
                  {isActive && (
                    <motion.div
                      layoutId="cmdRow"
                      transition={{ type: 'spring', stiffness: 500, damping: 36 }}
                      className="absolute inset-0 rounded-xl bg-[#FFE4EA]/65"
                    />
                  )}
                  <div className="relative z-10 flex items-center gap-2.5">
                    {entry.icon === 'create' && <Plus size={15} className="text-[#E11D48]" />}
                    {entry.icon === 'sync' && <ArrowsClockwise size={15} className="text-[#2563EB]" />}
                    {entry.icon === 'journal' && <Notebook size={15} className="text-[#E11D48]" />}
                    {entry.icon === 'bento' && <SquaresFour size={15} className="text-[#D97706]" />}
                    {entry.icon === 'editorial' && <BookOpenText size={15} className="text-[#C2410C]" />}
                    {entry.icon === 'settings' && <GearSix size={15} className="text-[#7A6F68]" />}
                    <span className="text-[13px] font-medium text-[#2B2523]">
                      {entry.label}
                    </span>
                  </div>
                  <span className="relative z-10 text-[11px] text-[#8A7E77]">
                    {entry.hint}
                  </span>
                </div>
              );
            })
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-[#F1E8E1] bg-[#FAF4EF] flex items-center justify-between text-[11px] text-[#8A7E77]">
          <div className="flex items-center gap-3">
            <span>↑↓ Chọn</span>
            <span className="inline-flex items-center gap-1">
              <KeyReturn size={12} /> Mở
            </span>
            <span className="hidden sm:inline">Ctrl+Enter Copy</span>
          </div>
          <span className="font-mono">{prompts.length} prompt</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
