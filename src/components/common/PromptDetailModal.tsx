import { useMemo, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import {
  ArrowCounterClockwise,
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
  buildRenderSegments,
  copyToClipboard,
  extractVariables,
  interpolateVariables,
  parseTags,
} from '../../utils/promptUtils';
import { JournalNotebookDoodle } from '../MedicalStickers';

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

function renderVars(text: string, values: Record<string, string>): ReactNode[] {
  return buildRenderSegments(text, values).map((seg, idx) =>
    seg.status === 'filled' ? (
      <span
        key={idx}
        className="px-1.5 py-0.5 mx-0.5 rounded-md bg-[#DBEAFE] text-[#1E40AF] ring-1 ring-[#93C5FD] font-semibold text-[13px]"
      >
        {seg.text}
      </span>
    ) : seg.status === 'pending' ? (
      <span
        key={idx}
        className="px-1.5 py-0.5 mx-0.5 rounded-md bg-[#FDE68A]/70 text-[#78350F] font-mono text-[13px]"
      >
        {seg.text}
      </span>
    ) : (
      <span key={idx}>{seg.text}</span>
    )
  );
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
  const variables = useMemo(
    () => extractVariables(prompt.prompt_content),
    [prompt.prompt_content]
  );
  const tags = useMemo(() => parseTags(prompt.tags), [prompt.tags]);

  const [varValues, setVarValues] = useState<Record<string, string>>({});
  const [copiedMode, setCopiedMode] = useState<'filled' | 'raw' | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const finalText = useMemo(
    () => interpolateVariables(prompt.prompt_content, varValues),
    [prompt.prompt_content, varValues]
  );
  const hasFilledAny = Object.values(varValues).some((v) => v.trim() !== '');

  async function copyText(text: string, mode: 'filled' | 'raw') {
    const ok = await copyToClipboard(text);
    if (!ok) return;
    setCopiedMode(mode);
    onCopied(prompt.title || prompt.id);
    setTimeout(() => setCopiedMode(null), 1500);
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

          {variables.length > 0 && (
            <div className="rounded-2xl bg-[#FFF8F3] border border-[#F1E3D8] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#5C514B]">
                  Điền nhanh thông tin ({variables.length})
                </span>
                {hasFilledAny && (
                  <button
                    type="button"
                    onClick={() => setVarValues({})}
                    className="inline-flex items-center gap-1 text-xs text-[#8A7E77] hover:text-[#2B2523] cursor-pointer"
                  >
                    <ArrowCounterClockwise size={13} />
                    Đặt lại
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {variables.map((v) => (
                  <div key={v}>
                    <label className="block text-[11px] font-medium text-[#9A3412] mb-1">
                      {v}
                    </label>
                    <input
                      type="text"
                      value={varValues[v] || ''}
                      onChange={(e) =>
                        setVarValues((prev) => ({ ...prev, [v]: e.target.value }))
                      }
                      placeholder={`Nhập ${v}...`}
                      className="w-full h-9 px-3 text-xs rounded-xl border border-[#E7DDD5] bg-white focus:outline-none focus:border-[#E11D48]"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl bg-[#FAF4EF] border border-[#EFE2D8] p-5 text-sm leading-relaxed text-[#2B2523] whitespace-pre-wrap break-words select-text">
            {renderVars(prompt.prompt_content, varValues)}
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

          <div className="flex items-center gap-2">
            {variables.length > 0 && hasFilledAny && (
              <button
                type="button"
                onClick={() => copyText(prompt.prompt_content, 'raw')}
                className="px-3 py-2 rounded-xl text-xs font-medium text-[#6E625B] hover:bg-[#F7EFEA] cursor-pointer"
              >
                {copiedMode === 'raw' ? 'Đã copy gốc' : 'Copy bản gốc'}
              </button>
            )}
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => copyText(finalText, 'filled')}
              className={`px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 text-white shadow-[0_3px_10px_rgba(244,63,94,0.28)] cursor-pointer ${
                copiedMode === 'filled'
                  ? 'bg-[#2563EB]'
                  : 'bg-[#F43F5E] hover:bg-[#E11D48]'
              }`}
            >
              {copiedMode === 'filled' ? <Check size={15} weight="bold" /> : <CopySimple size={15} />}
              <span>{copiedMode === 'filled' ? 'Đã sao chép!' : 'Sao chép Prompt'}</span>
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
