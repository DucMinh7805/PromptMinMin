import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, CopySimple, SelectionAll, WarningCircle, X } from '@phosphor-icons/react';
import { copyToClipboard } from '../../utils/promptUtils';

interface ManualCopyModalProps {
  label: string;
  text: string;
  onSuccess: (label: string) => void;
  onClose: () => void;
}

export function ManualCopyModal({ label, text, onSuccess, onClose }: ManualCopyModalProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [selectedHint, setSelectedHint] = useState(false);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.focus();
    el.select();
    el.setSelectionRange(0, text.length);
  }, [text]);

  function handleSelectAll() {
    const el = textareaRef.current;
    if (!el) return;
    el.focus();
    el.select();
    el.setSelectionRange(0, text.length);
    setSelectedHint(true);
    setTimeout(() => setSelectedHint(false), 1500);
  }

  async function handleRetryCopy() {
    const ok = await copyToClipboard(text);
    if (ok) {
      onSuccess(label);
      onClose();
    } else {
      handleSelectAll();
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6 bg-[#2B2523]/35 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ type: 'spring', stiffness: 440, damping: 34 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-[#FFFDFB] rounded-3xl shadow-[0_20px_50px_rgba(43,37,35,0.2)] border border-[#ECE2DA] overflow-hidden flex flex-col"
      >
        <div className="px-5 py-4 border-b border-[#F1E8E1] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center shrink-0">
              <WarningCircle size={18} weight="fill" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-[#2B2523] truncate">
                Chọn & sao chép thủ công
              </h2>
              <p className="text-[11px] text-[#8A7E77] truncate">{label}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="p-1.5 rounded-xl text-[#8A7E77] hover:text-[#2B2523] hover:bg-[#F7EFEA] cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <p className="text-xs text-[#5C514B] leading-relaxed">
            Trình duyệt đang chặn truy cập clipboard tự động. Bạn bấm{' '}
            <strong>Chọn tất cả</strong> rồi nhấn <strong>Ctrl+C</strong> (hoặc chạm giữ →{' '}
            <strong>Sao chép</strong>) để lấy nội dung:
          </p>

          <textarea
            ref={textareaRef}
            readOnly
            value={text}
            rows={8}
            onFocus={(e) => {
              e.currentTarget.select();
              e.currentTarget.setSelectionRange(0, text.length);
            }}
            className="w-full p-3.5 rounded-2xl border border-[#E7DDD5] bg-[#FAF4EF] text-xs font-mono text-[#2B2523] leading-relaxed focus:outline-none focus:border-[#F43F5E]"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={handleSelectAll}
              className="px-3.5 py-2.5 rounded-xl bg-[#FAF4EF] hover:bg-[#F1E6DD] border border-[#E7DDD5] text-xs font-semibold text-[#5C514B] inline-flex items-center gap-1.5 cursor-pointer"
            >
              {selectedHint ? <Check size={14} weight="bold" /> : <SelectionAll size={14} />}
              <span>{selectedHint ? 'Đã bôi đen toàn bộ' : 'Chọn tất cả'}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRetryCopy}
                className="px-4 py-2.5 rounded-xl bg-[#F43F5E] hover:bg-[#E11D48] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CopySimple size={14} />
                <span>Thử sao chép lại</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2.5 rounded-xl border border-[#E7DDD5] text-xs font-semibold text-[#6E625B] hover:bg-[#F7EFEA] cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
