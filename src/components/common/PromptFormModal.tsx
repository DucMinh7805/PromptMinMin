import { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { BracketsCurly, CircleNotch, Sparkle, WarningCircle, X } from '@phosphor-icons/react';
import type { PromptItem } from '../../types/prompt';
import { extractVariables, parseTags } from '../../utils/promptUtils';

interface PromptFormModalProps {
  mode: 'create' | 'edit';
  initialPrompt?: PromptItem;
  defaultOwner: string;
  existingTags: string[];
  onClose: () => void;
  onSave: (data: {
    id?: string;
    title: string;
    tags: string;
    prompt_content: string;
    owner: string;
  }) => Promise<void>;
}

export function PromptFormModal({
  mode,
  initialPrompt,
  defaultOwner,
  existingTags,
  onClose,
  onSave,
}: PromptFormModalProps) {
  const [title, setTitle] = useState(initialPrompt?.title || '');
  const [tags, setTags] = useState(initialPrompt?.tags || '');
  const [owner, setOwner] = useState(initialPrompt?.owner || defaultOwner || '');
  const [content, setContent] = useState(initialPrompt?.prompt_content || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const detectedVars = useMemo(() => extractVariables(content), [content]);
  const currentTagList = useMemo(() => parseTags(tags), [tags]);

  function addSuggestedTag(tag: string) {
    if (currentTagList.some((t) => t.toLowerCase() === tag.toLowerCase())) return;
    setTags(currentTagList.length > 0 ? `${currentTagList.join(', ')}, ${tag}` : tag);
  }

  function insertPlaceholder() {
    const el = textareaRef.current;
    if (!el) {
      setContent((prev) => prev + '{{ten_bien}}');
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const rawSelected = content.slice(start, end).trim();
    const cleaned = rawSelected.replace(/^(\{\{|\[)|(\]|\}\})$/g, '').trim();
    const inner = cleaned || 'ten_bien';
    const snippet = `{{${inner}}}`;
    const next = content.slice(0, start) + snippet + content.slice(end);
    setContent(next);
    requestAnimationFrame(() => {
      el.focus();
      if (cleaned) {
        el.setSelectionRange(start, start + snippet.length);
      } else {
        el.setSelectionRange(start + 2, start + 10);
      }
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!title.trim()) {
      setError('Bạn nhập tên prompt trước nhé.');
      return;
    }
    if (!content.trim()) {
      setError('Nội dung prompt đang trống.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        id: mode === 'edit' ? initialPrompt?.id : undefined,
        title: title.trim(),
        tags: parseTags(tags).join(', '),
        prompt_content: content,
        owner: owner.trim(),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lưu thất bại.');
    } finally {
      setSaving(false);
    }
  }

  const unusedSuggestions = existingTags.filter(
    (t) => !currentTagList.some((c) => c.toLowerCase() === t.toLowerCase())
  );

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
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] bg-[#FFFDFB] rounded-3xl shadow-[0_20px_50px_rgba(43,37,35,0.16)] border border-[#ECE2DA] flex flex-col overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-[#F1E8E1] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-[#FFE4EA] text-[#E11D48] flex items-center justify-center">
              <Sparkle size={17} weight="duotone" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[#2B2523]">
                {mode === 'edit' ? `Sửa Prompt · ${initialPrompt?.id}` : 'Thêm Prompt mới'}
              </h2>
              <p className="text-[11px] text-[#8A7E77]">Đồng bộ thẳng vào Google Sheet</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="p-2 rounded-xl text-[#8A7E77] hover:text-[#2B2523] hover:bg-[#F7EFEA] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#5C514B] mb-1.5">
                Tiêu đề Prompt *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Vd: Tóm tắt bệnh án Nội khoa chuẩn SOAP"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E7DDD5] bg-white focus:outline-none focus:border-[#E11D48] transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5C514B] mb-1.5">
                Người tạo
              </label>
              <input
                type="text"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                placeholder="Vd: Minh"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E7DDD5] bg-white focus:outline-none focus:border-[#E11D48] transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5C514B] mb-1.5">
              Tags (cách nhau dấu phẩy)
            </label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Vd: Nội khoa, Ngoại khoa, MCQ"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E7DDD5] bg-white focus:outline-none focus:border-[#E11D48] transition"
            />
            {unusedSuggestions.length > 0 && (
              <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] text-[#8A7E77]">Gợi ý:</span>
                {unusedSuggestions.slice(0, 8).map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => addSuggestedTag(tag)}
                    className="text-xs px-2.5 py-0.5 rounded-full bg-[#F7EFEA] hover:bg-[#FFE4EA] text-[#5C514B] hover:text-[#E11D48] transition cursor-pointer"
                  >
                    + {tag}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
              <label className="text-xs font-semibold text-[#5C514B]">
                Nội dung Prompt *
              </label>
              <button
                type="button"
                onClick={insertPlaceholder}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A3412] bg-[#FFEDD5] hover:bg-[#FED7AA] px-2.5 py-1 rounded-full transition cursor-pointer"
              >
                <BracketsCurly size={14} />
                Bôi đen hoặc chèn ô điền {`{{...}}`}
              </button>
            </div>
            <textarea
              ref={textareaRef}
              rows={8}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Nhập nội dung prompt... Dùng {{ten_benh}} (hoặc bôi đen đoạn cần thay rồi bấm nút trên) để tạo ô điền nhanh trước khi sao chép."
              className="w-full px-4 py-3 text-sm rounded-2xl border border-[#E7DDD5] bg-white focus:outline-none focus:border-[#E11D48] leading-relaxed resize-y transition"
            />
            {detectedVars.length > 0 ? (
              <div className="mt-2 flex items-center gap-1.5 flex-wrap text-xs text-[#7A6F68]">
                <span className="font-medium text-[#9A3412]">
                  Sẽ tạo {detectedVars.length} ô điền nhanh:
                </span>
                {detectedVars.map((v) => (
                  <code
                    key={v}
                    className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-[11px]"
                  >
                    {v}
                  </code>
                ))}
              </div>
            ) : (
              <p className="mt-1.5 text-[11px] text-[#8A7E77]">
                Mẹo: Muốn phần nào tự biến thành ô nhập khi dùng, hãy bọc nó bằng{' '}
                <code className="px-1 py-0.5 rounded bg-[#F7EFEA] text-[#9A3412]">{`{{ten_bien}}`}</code>.
              </p>
            )}
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-[#FFE4EA] text-[#BE123C] text-xs font-medium">
              <WarningCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-3 flex items-center justify-end gap-2 border-t border-[#F1E8E1]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#E7DDD5] text-xs font-semibold text-[#6E625B] hover:bg-[#F7EFEA] cursor-pointer"
            >
              Hủy
            </button>
            <motion.button
              type="submit"
              whileTap={{ scale: 0.96 }}
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#F43F5E] hover:bg-[#E11D48] disabled:opacity-60 text-white text-xs font-semibold shadow-[0_3px_10px_rgba(244,63,94,0.28)] transition cursor-pointer"
            >
              {saving && <CircleNotch size={15} className="animate-spin" />}
              <span>{mode === 'edit' ? 'Lưu thay đổi' : 'Lưu Prompt'}</span>
            </motion.button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
