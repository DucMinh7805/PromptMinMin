import { useMemo } from 'react';
import { ArrowCounterClockwise } from '@phosphor-icons/react';
import { buildReplacedSegments } from '../../utils/promptUtils';

interface QuickReplacePanelProps {
  targets: string[];
  values: Record<string, string>;
  onChange: (target: string, nextValue: string) => void;
  onReset: () => void;
  variant?: 'rose' | 'editorial';
  autoFocusFirst?: boolean;
}

/**
 * Renders user-defined verbatim replacement inputs for Kiểu A prompts.
 */
export function QuickReplacePanel({
  targets,
  values,
  onChange,
  onReset,
  variant = 'rose',
  autoFocusFirst = false,
}: QuickReplacePanelProps) {
  if (targets.length === 0) return null;

  const filledCount = targets.filter((t) => Boolean(values[t]?.trim())).length;
  const focusClass =
    variant === 'editorial'
      ? 'focus:border-[#C2410C]'
      : 'focus:border-[#F43F5E]';

  return (
    <div
      className={`rounded-2xl border p-4 space-y-2.5 ${
        variant === 'editorial'
          ? 'bg-[#FAF7F2] border-[#EAE1D5]'
          : 'bg-white border-[#EFE3DA]'
      }`}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-[#2B2523]">
            Thay đổi nhanh trước khi sao chép ({targets.length} mục)
          </span>
          {filledCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-[#DBEAFE] text-[#1E40AF] text-[10.5px] font-semibold">
              Đã thay {filledCount}/{targets.length} — bấm Sao chép sẽ lấy bản mới
            </span>
          )}
        </div>

        {filledCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs text-[#7A6F68] hover:text-[#2B2523] cursor-pointer"
          >
            <ArrowCounterClockwise size={13} />
            Đặt lại
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
        {targets.map((target, idx) => (
          <div key={target}>
            <label
              title={target}
              className="block text-[11px] font-medium text-[#7A3528] mb-1 truncate"
            >
              Đổi: {target}
            </label>
            <input
              type="text"
              autoFocus={autoFocusFirst && idx === 0}
              value={values[target] || ''}
              onChange={(e) => onChange(target, e.target.value)}
              placeholder="Để trống = giữ nguyên"
              className={`w-full h-9 px-3 text-xs rounded-xl bg-white border border-[#E5DACB] focus:outline-none transition ${focusClass}`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

interface PromptBodyRendererProps {
  content: string;
  targets: string[];
  values: Record<string, string>;
}

/**
 * Displays prompt text while highlighting target snippets and live replacements.
 */
export function PromptBodyRenderer({
  content,
  targets,
  values,
}: PromptBodyRendererProps) {
  const segments = useMemo(
    () => buildReplacedSegments(content, targets, values),
    [content, targets, values]
  );

  return (
    <>
      {segments.map((seg, idx) =>
        seg.status === 'replaced' ? (
          <span
            key={idx}
            className="px-1.5 py-0.5 mx-0.5 rounded-md bg-[#DBEAFE] text-[#1E40AF] ring-1 ring-[#93C5FD] font-semibold"
          >
            {seg.text}
          </span>
        ) : seg.status === 'target' ? (
          <span
            key={idx}
            className="px-1 py-0.5 mx-0.5 rounded bg-[#FFF1E6] text-[#9A3412] underline decoration-dashed decoration-[#F43F5E]/60 underline-offset-2"
          >
            {seg.text}
          </span>
        ) : (
          <span key={idx}>{seg.text}</span>
        )
      )}
    </>
  );
}
