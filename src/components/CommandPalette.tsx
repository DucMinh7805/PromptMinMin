import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpenText,
  Check,
  CopySimple,
  KeyReturn,
  MagnifyingGlass,
  Notebook,
  ShieldCheck,
  SlidersHorizontal,
  SquaresFour,
} from '@phosphor-icons/react';
import type { PromptItem, UiStyle } from '../types/prompt';
import {
  getPromptMeta,
  hasPromptVariables,
  matchesPromptSearch,
  normalizeVietnamese,
} from '../utils/promptUtils';

interface CommandPaletteProps {
  open: boolean;
  prompts: PromptItem[];
  uiStyle: UiStyle;
  onClose: () => void;
  onSelectPrompt: (prompt: PromptItem, options?: { focusVariables?: boolean }) => void;
  onCopyPrompt: (prompt: PromptItem) => void;
  onChangeStyle: (style: UiStyle) => void;
  onOpenManagement: () => void;
}

type PaletteEntry =
  | { kind: 'prompt'; id: string; prompt: PromptItem }
  | {
      kind: 'action';
      id: string;
      label: string;
      hint: string;
      run: () => void;
      icon: 'journal' | 'bento' | 'editorial' | 'management';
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
  onClose,
  onSelectPrompt,
  onCopyPrompt,
  onChangeStyle,
  onOpenManagement,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const entries: PaletteEntry[] = useMemo(() => {
    const nq = normalizeVietnamese(query);
    const actions: PaletteEntry[] = [
      ...(uiStyle !== 'bento'
        ? [
            {
              kind: 'action' as const,
              id: 'act-bento',
              label: 'Đổi sang giao diện Bento Sticker',
              hint: 'Thẻ pastel',
              icon: 'bento' as const,
              run: () => {
                onChangeStyle('bento');
                onClose();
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
              hint: 'Sổ tay',
              icon: 'journal' as const,
              run: () => {
                onChangeStyle('journal');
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
              hint: 'Tạp chí',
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
        id: 'act-management',
        label: 'Mở Khu quản lý kho',
        hint: 'Tạo, Sửa, Đồng bộ & Sao lưu',
        icon: 'management',
        run: () => {
          onClose();
          onOpenManagement();
        },
      },
    ];

    const matchedPrompts: PaletteEntry[] = prompts
      .filter((p) => matchesPromptSearch(p, query))
      .slice(0, 12)
      .map((p) => ({ kind: 'prompt', id: p.id, prompt: p }));

    const matchedActions = nq
      ? actions.filter((a) =>
          normalizeVietnamese(a.kind === 'action' ? `${a.label} ${a.hint}` : '').includes(nq)
        )
      : actions;

    return [...matchedPrompts, ...matchedActions];
  }, [query, prompts, uiStyle, onClose, onChangeStyle, onOpenManagement]);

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
        if (hasPromptVariables(target.prompt)) {
          onSelectPrompt(target.prompt, { focusVariables: true });
          onClose();
        } else {
          onCopyPrompt(target.prompt);
          setCopiedId(target.id);
          setTimeout(() => onClose(), 260);
        }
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
            placeholder="Tìm nhanh (ECG, điện tim, AVCN, quiz...) hoặc đổi giao diện"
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
                const meta = getPromptMeta(entry.prompt);
                const hasVars = hasPromptVariables(entry.prompt);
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
                        <div className="text-[11px] text-[#8A7E77] truncate">
                          {meta.taskGroups.join(' · ')}
                          {meta.status === 'recommended' ? ' · Khuyên dùng' : ''}
                          {meta.status === 'legacy' ? ' · Bản cũ' : ''}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (hasVars) {
                          onSelectPrompt(entry.prompt, { focusVariables: true });
                          onClose();
                        } else {
                          onCopyPrompt(entry.prompt);
                          setCopiedId(entry.id);
                          setTimeout(() => setCopiedId(null), 900);
                        }
                      }}
                      aria-label={hasVars ? 'Điền & sao chép' : 'Copy nhanh'}
                      className="relative z-10 p-1.5 rounded-lg text-[#7A6F68] hover:text-[#E11D48] hover:bg-white cursor-pointer"
                    >
                      {hasVars ? (
                        <SlidersHorizontal size={14} />
                      ) : copiedId === entry.id ? (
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
                    {entry.icon === 'journal' && <Notebook size={15} className="text-[#E11D48]" />}
                    {entry.icon === 'bento' && <SquaresFour size={15} className="text-[#D97706]" />}
                    {entry.icon === 'editorial' && <BookOpenText size={15} className="text-[#C2410C]" />}
                    {entry.icon === 'management' && <ShieldCheck size={15} className="text-[#E11D48]" />}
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
            <span className="hidden sm:inline">Ctrl+Enter Sao chép</span>
          </div>
          <span className="font-mono">{prompts.length} prompt</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
