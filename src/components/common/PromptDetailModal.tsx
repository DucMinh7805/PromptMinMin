import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  Copy,
  CopySimple,
  Heart,
  PencilSimple,
  Trash,
  X,
} from '@phosphor-icons/react';
import type { PromptItem } from '../../types/prompt';
import {
  applyTargetReplacements,
  copyToClipboard,
  parseChangeTargets,
  parseTags,
} from '../../utils/promptUtils';
import { JournalNotebookDoodle } from '../MedicalStickers';
import { PromptBodyRenderer, QuickReplacePanel } from './QuickReplacePanel';

interface PromptDetailModalProps {
  prompt: PromptItem;
  isPinned: boolean;
  onTogglePin: (id: string) => void;
  onClose: () => void;
  onEdit: (prompt: PromptItem) => void;
  onDuplicate: (prompt: PromptItem) => void;
  onDelete: (id: string) => Promise<void>;
  onCopied: (label: string) => void;
}

export function PromptDetailModal({
  prompt,
  isPinned,
  onTogglePin,
  onClose,
  onEdit,
  onDuplicate,
  onDelete,
  onCopied,
}: PromptDetailModalProps) {
  const tags = useMemo(() => parseTags(prompt.tags), [prompt.tags]);
  const targets = useMemo(() => parseChangeTargets(prompt.variables), [prompt.variables]);

  const [prevPromptId, setPrevPromptId] = useState(prompt.id);
  const [replacements, setReplacements] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (prompt.id !== prevPromptId) {
    setPrevPromptId(prompt.id);
    setReplacements({});
  }

  const finalText = useMemo(
    () => applyTargetReplacements(prompt.prompt_content, targets, replacements),
    [prompt.prompt_content, targets, replacements]
  );

  async function handleCopy() {
    const ok = await copyToClipboard(finalText);
    if (!ok) return;
    setCopied(true);
    onCopied(prompt.title || prompt.id);
    setTimeout(() => setCopied(false), 1500);
  }

  async function handleConfirmDelete() {
    setDeleting(true);
    try {
      await onDelete(prompt.id);
      onClose();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#2B2523]/30 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[90vh] bg-[#FFFDFB] rounded-3xl shadow-[0_20px_50px_rgba(43,37,35,0.16)] border border-[#ECE2DA] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#F1E8E1] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-[#F7EFEA] text-[#7A6F68]">
              {prompt.id}
            </span>
            {prompt.owner && (
              <span className="text-xs font-medium text-[#7A6F68] truncate">
                {prompt.owner}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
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
              onClick={() => onEdit(prompt)}
              aria-label="Sửa"
              className="p-2 rounded-xl text-[#8A7E77] hover:text-[#2B2523] hover:bg-[#F7EFEA] cursor-pointer"
            >
              <PencilSimple size={16} />
            </button>
            <button
              type="button"
              onClick={() => onDuplicate(prompt)}
              aria-label="Nhân bản"
              className="p-2 rounded-xl text-[#8A7E77] hover:text-[#2B2523] hover:bg-[#F7EFEA] cursor-pointer"
            >
              <Copy size={16} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="p-2 rounded-xl text-[#8A7E77] hover:text-[#2B2523] hover:bg-[#F7EFEA] cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <div className="flex flex-col items-center text-center space-y-2">
            <JournalNotebookDoodle />
            <h2 className="text-xl font-bold text-[#2B2523]">{prompt.title}</h2>
            {tags.length > 0 && (
              <div className="flex flex-wrap justify-center gap-1.5">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#FFE4EA] text-[#BE123C]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>

          <QuickReplacePanel
            targets={targets}
            values={replacements}
            onChange={(target, nextValue) =>
              setReplacements((prev) => ({ ...prev, [target]: nextValue }))
            }
            onReset={() => setReplacements({})}
            variant="rose"
          />

          <div className="rounded-2xl bg-[#FAF4EF] border border-[#EFE2D8] p-5 text-sm leading-relaxed text-[#2B2523] whitespace-pre-wrap break-words select-text">
            <PromptBodyRenderer
              content={prompt.prompt_content}
              targets={targets}
              values={replacements}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#F1E8E1] flex flex-wrap items-center justify-between gap-3">
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-[#BE123C] hover:bg-[#FFE4EA] cursor-pointer"
            >
              <Trash size={15} />
              Xóa prompt
            </button>
          ) : (
            <div className="flex items-center gap-2 bg-[#FFE4EA] px-3 py-1.5 rounded-xl">
              <span className="text-xs font-medium text-[#9F1239]">Xác nhận xóa?</span>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-2.5 py-1 rounded-lg bg-[#E11D48] text-white text-xs font-semibold cursor-pointer"
              >
                {deleting ? '...' : 'Xóa'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="text-xs text-[#6E625B] cursor-pointer"
              >
                Hủy
              </button>
            </div>
          )}

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={handleCopy}
            className={`px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 text-white shadow-[0_3px_10px_rgba(244,63,94,0.28)] cursor-pointer ${
              copied ? 'bg-[#2563EB]' : 'bg-[#F43F5E] hover:bg-[#E11D48]'
            }`}
          >
            {copied ? <Check size={15} weight="bold" /> : <CopySimple size={15} />}
            <span>{copied ? 'Đã sao chép!' : 'Sao chép Prompt'}</span>
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
