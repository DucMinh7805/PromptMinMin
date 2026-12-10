import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  CopySimple,
  Heart,
  ShareNetwork,
  Sparkle,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
import type { PromptItem } from '../../types/prompt';
import {
  applyTargetReplacements,
  copyToClipboard,
  getPromptMeta,
  parseChangeTargets,
} from '../../utils/promptUtils';
import { JournalNotebookDoodle } from '../MedicalStickers';
import { PromptBodyRenderer, QuickReplacePanel } from './QuickReplacePanel';

interface PromptDetailModalProps {
  prompt: PromptItem;
  focusVariables?: boolean;
  isPinned: boolean;
  onTogglePin: (id: string) => void;
  onSwitchPrompt: (promptId: string) => void;
  onShare: (prompt: PromptItem) => void;
  onClose: () => void;
  onCopied: (label: string) => void;
  onCopyBlocked: (text: string, label: string) => void;
}

export function PromptDetailModal({
  prompt,
  focusVariables = false,
  isPinned,
  onTogglePin,
  onSwitchPrompt,
  onShare,
  onClose,
  onCopied,
  onCopyBlocked,
}: PromptDetailModalProps) {
  const meta = useMemo(() => getPromptMeta(prompt), [prompt]);
  const targets = useMemo(() => parseChangeTargets(prompt.variables), [prompt.variables]);
  const hasVariables = targets.length > 0;

  const [prevPromptId, setPrevPromptId] = useState(prompt.id);
  const [replacements, setReplacements] = useState<Record<string, string>>({});
  const [copiedKind, setCopiedKind] = useState<'filled' | 'raw' | null>(null);

  if (prompt.id !== prevPromptId) {
    setPrevPromptId(prompt.id);
    setReplacements({});
    setCopiedKind(null);
  }

  const filledCount = targets.filter((t) => Boolean(replacements[t]?.trim())).length;

  const finalText = useMemo(
    () => applyTargetReplacements(prompt.prompt_content, targets, replacements),
    [prompt.prompt_content, targets, replacements]
  );

  async function handleCopyText(text: string, kind: 'filled' | 'raw', label: string) {
    const ok = await copyToClipboard(text);
    if (!ok) {
      onCopyBlocked(text, label);
      return;
    }
    setCopiedKind(kind);
    onCopied(label);
    setTimeout(() => setCopiedKind(null), 1500);
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 bg-[#2B2523]/30 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[92dvh] bg-[#FFFDFB] rounded-3xl shadow-[0_20px_50px_rgba(43,37,35,0.16)] border border-[#ECE2DA] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-[#F1E8E1] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-wrap">
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-[#F7EFEA] text-[#7A6F68]">
              {prompt.id}
            </span>
            {meta.status === 'recommended' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#166534] text-[11px] font-semibold">
                <Sparkle size={11} weight="fill" />
                Khuyên dùng
              </span>
            )}
            {meta.status === 'legacy' && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-[11px] font-semibold">
                Bản cũ
              </span>
            )}
            {prompt.owner && (
              <span className="text-xs font-medium text-[#7A6F68] truncate hidden sm:inline">
                · {prompt.owner}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onShare(prompt)}
              className="px-2.5 py-1.5 rounded-xl bg-[#FAF4EF] hover:bg-[#EFE5DD] text-[#5C514B] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ShareNetwork size={14} />
              <span>Chia sẻ</span>
            </button>
            <button
              type="button"
              onClick={() => onTogglePin(prompt.id)}
              aria-label="Yêu thích"
              className={`p-2 rounded-xl transition cursor-pointer ${
                isPinned
                  ? 'bg-[#FFE4EA] text-[#E11D48]'
                  : 'text-[#8A7E77] hover:bg-[#F7EFEA]'
              }`}
            >
              <Heart size={16} weight={isPinned ? 'fill' : 'regular'} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="p-2 rounded-xl text-[#8A7E77] hover:text-[#2B2523] hover:bg-[#F7EFEA] cursor-pointer"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-5">
          {meta.status === 'legacy' && (
            <div className="rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#92400E]">
              <div className="flex items-center gap-2">
                <WarningCircle size={16} weight="fill" className="shrink-0 text-[#D97706]" />
                <span>Đây là phiên bản cũ — bạn có thể xem bản gọn và mới hơn trong mục Khuyên dùng.</span>
              </div>
              {meta.replacedById && (
                <button
                  type="button"
                  onClick={() => onSwitchPrompt(meta.replacedById!)}
                  className="self-start sm:self-auto px-3 py-1.5 rounded-xl bg-white/90 hover:bg-white text-[#92400E] font-semibold inline-flex items-center gap-1 shadow-2xs cursor-pointer shrink-0"
                >
                  <span>Mở bản khuyên dùng</span>
                  <ArrowRight size={13} />
                </button>
              )}
            </div>
          )}

          <div className="flex flex-col items-center text-center space-y-2">
            <JournalNotebookDoodle />
            <h2 className="text-lg sm:text-xl font-bold text-[#2B2523] leading-snug">
              {prompt.title}
            </h2>
            <p className="text-xs text-[#6E625B] max-w-xl leading-relaxed">{meta.purpose}</p>
            <div className="flex flex-wrap justify-center gap-1.5">
              {meta.taskGroups.map((g) => (
                <span
                  key={g}
                  className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#FFE4EA] text-[#BE123C]"
                >
                  {g}
                </span>
              ))}
            </div>
          </div>

          <QuickReplacePanel
            targets={targets}
            values={replacements}
            autoFocusFirst={focusVariables}
            onChange={(target, nextValue) =>
              setReplacements((prev) => ({ ...prev, [target]: nextValue }))
            }
            onReset={() => setReplacements({})}
            variant="rose"
          />

          <div className="rounded-2xl bg-[#FAF4EF] border border-[#EFE2D8] p-4 sm:p-5 text-[13.5px] sm:text-sm leading-relaxed text-[#2B2523] whitespace-pre-wrap break-words select-text">
            <PromptBodyRenderer
              content={prompt.prompt_content}
              targets={targets}
              values={replacements}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3.5 border-t border-[#F1E8E1] flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5">
          {hasVariables ? (
            <button
              type="button"
              onClick={() =>
                handleCopyText(
                  prompt.prompt_content,
                  'raw',
                  `${prompt.title || prompt.id} (Mẫu gốc)`
                )
              }
              className={`w-full sm:w-auto px-4 py-2.5 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition ${
                copiedKind === 'raw'
                  ? 'bg-[#EFF6FF] border-[#93C5FD] text-[#1D4ED8]'
                  : 'bg-white border-[#E7DDD5] text-[#5C514B] hover:bg-[#FAF4EF]'
              }`}
            >
              {copiedKind === 'raw' ? <Check size={14} weight="bold" /> : <CopySimple size={14} />}
              <span>{copiedKind === 'raw' ? 'Đã chép mẫu gốc' : 'Sao chép mẫu gốc'}</span>
            </button>
          ) : (
            <div className="hidden sm:block text-[11px] text-[#8A7E77]">
              Chạm để sao chép nguyên văn prompt
            </div>
          )}

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() =>
              handleCopyText(finalText, 'filled', prompt.title || prompt.id)
            }
            className={`w-full sm:w-auto px-5 py-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 text-white shadow-[0_3px_10px_rgba(244,63,94,0.28)] cursor-pointer ${
              copiedKind === 'filled' ? 'bg-[#2563EB]' : 'bg-[#F43F5E] hover:bg-[#E11D48]'
            }`}
          >
            {copiedKind === 'filled' ? (
              <Check size={15} weight="bold" />
            ) : (
              <CopySimple size={15} />
            )}
            <span>
              {copiedKind === 'filled'
                ? 'Đã sao chép!'
                : hasVariables
                  ? filledCount > 0
                    ? `Sao chép bản đã điền (${filledCount}/${targets.length})`
                    : 'Sao chép bản đã điền'
                  : 'Sao chép Prompt'}
            </span>
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
