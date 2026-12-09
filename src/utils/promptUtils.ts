import type { PromptItem } from '../types/prompt';

export function parseTags(tagsStr: string): string[] {
  if (!tagsStr) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of tagsStr.split(',')) {
    const tag = raw.trim();
    if (!tag) continue;
    const key = tag.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(tag);
    }
  }
  return result;
}

/**
 * Parses user-specified replaceable snippets (one per line, verbatim from prompt_content).
 */
export function parseChangeTargets(raw?: string): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const targets: string[] = [];
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    targets.push(trimmed);
  }
  return targets;
}

export function countTargetMatches(content: string, target: string): number {
  if (!content || !target) return 0;
  let count = 0;
  let pos = 0;
  while ((pos = content.indexOf(target, pos)) !== -1) {
    count++;
    pos += target.length;
  }
  return count;
}

export interface ReplacedSegment {
  text: string;
  status: 'plain' | 'target' | 'replaced';
  target?: string;
}

/**
 * Splits prompt content at exact non-overlapping occurrences of user targets
 * (prioritizing longer target strings first so shorter substrings do not shadow longer ones).
 */
export function buildReplacedSegments(
  content: string,
  targets: string[],
  replacements: Record<string, string>
): ReplacedSegment[] {
  if (!content) return [];
  const cleanTargets = targets.filter(Boolean);
  if (cleanTargets.length === 0) {
    return [{ text: content, status: 'plain' }];
  }

  const ordered = [...cleanTargets].sort((a, b) => b.length - a.length);
  const segments: ReplacedSegment[] = [];
  let cursor = 0;
  let plainStart = 0;

  while (cursor < content.length) {
    let matched: string | null = null;
    for (const candidate of ordered) {
      if (content.startsWith(candidate, cursor)) {
        matched = candidate;
        break;
      }
    }

    if (matched) {
      if (cursor > plainStart) {
        segments.push({ text: content.slice(plainStart, cursor), status: 'plain' });
      }
      const nextVal = replacements[matched];
      if (nextVal !== undefined && nextVal !== '') {
        segments.push({ text: nextVal, status: 'replaced', target: matched });
      } else {
        segments.push({ text: matched, status: 'target', target: matched });
      }
      cursor += matched.length;
      plainStart = cursor;
    } else {
      cursor++;
    }
  }

  if (plainStart < content.length) {
    segments.push({ text: content.slice(plainStart), status: 'plain' });
  }
  return segments;
}

export function applyTargetReplacements(
  content: string,
  targets: string[],
  replacements: Record<string, string>
): string {
  return buildReplacedSegments(content, targets, replacements)
    .map((s) => s.text)
    .join('');
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function parseSortableDate(raw: string): number {
  if (!raw) return 0;
  const trimmed = raw.trim();
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/.test(trimmed)
    ? trimmed.replace(' ', 'T')
    : trimmed;
  const ms = Date.parse(normalized);
  return Number.isNaN(ms) ? 0 : ms;
}

export function formatDisplayDate(raw: string): string {
  if (!raw) return '';
  const ms = parseSortableDate(raw);
  if (!ms) return raw.slice(0, 16);
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

const TAG_TONES = [
  'bg-sky-500/10 text-sky-700 border-sky-500/25',
  'bg-amber-500/10 text-amber-700 border-amber-500/25',
  'bg-violet-500/10 text-violet-700 border-violet-500/25',
  'bg-rose-500/10 text-rose-700 border-rose-500/25',
];

export const BENTO_PALETTES = [
  {
    bg: 'bg-[#FFF5D6]',
    border: 'border-[#F5DF9D]',
    badge: 'bg-[#FDE68A]/75 text-[#854D0E]',
    button: 'bg-[#FFFDF5] hover:bg-[#FEF3C7] border-[#EED58B] text-[#573B0B]',
  },
  {
    bg: 'bg-[#F2EBFF]',
    border: 'border-[#DCCCF8]',
    badge: 'bg-[#E4D4FF]/80 text-[#5B21B6]',
    button: 'bg-[#FBF9FF] hover:bg-[#EDE9FE] border-[#D7C3FA] text-[#4C1D95]',
  },
  {
    bg: 'bg-[#E4F2FE]',
    border: 'border-[#BFE0FA]',
    badge: 'bg-[#CBE6FC]/80 text-[#1E40AF]',
    button: 'bg-[#F7FBFF] hover:bg-[#DBEAFE] border-[#B6D9F8] text-[#1E3A8A]',
  },
  {
    bg: 'bg-[#FFECD9]',
    border: 'border-[#FAD3AE]',
    badge: 'bg-[#FED8B1]/80 text-[#9A3412]',
    button: 'bg-[#FFF9F3] hover:bg-[#FFEDD5] border-[#F8CCA3] text-[#7C2D12]',
  },
  {
    bg: 'bg-[#FFE7EC]',
    border: 'border-[#FBC5D0]',
    badge: 'bg-[#FECDD6]/80 text-[#9F1239]',
    button: 'bg-[#FFF8F9] hover:bg-[#FFE4E6] border-[#F8BCC9] text-[#881337]',
  },
];

export function estimateWordCount(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function getTagToneClass(tag: string): string {
  let hash = 0;
  for (let i = 0; i < tag.length; i++) {
    hash = (hash * 31 + tag.charCodeAt(i)) >>> 0;
  }
  return TAG_TONES[hash % TAG_TONES.length];
}

export function formatDateTimeNow(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(
    now.getHours()
  )}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportPromptsJson(prompts: PromptItem[]) {
  const date = new Date().toISOString().slice(0, 10);
  triggerDownload(
    `kho-prompt-${date}.json`,
    JSON.stringify(prompts, null, 2),
    'application/json;charset=utf-8'
  );
}

export function exportPromptsMarkdown(prompts: PromptItem[]) {
  const date = new Date().toISOString().slice(0, 10);
  const sections = prompts.map((p) => {
    const tags = parseTags(p.tags)
      .map((t) => `\`${t}\``)
      .join(' ');
    return [
      `## ${p.title || '(Không tiêu đề)'} (${p.id})`,
      `- **Tags:** ${tags || '—'}`,
      `- **Người tạo:** ${p.owner || '—'} | **Cập nhật:** ${p.updated_at || '—'}`,
      '',
      '```text',
      p.prompt_content,
      '```',
      '',
    ].join('\n');
  });

  const md = `# Kho Prompt (Backup ${date})\n\nTổng số: ${prompts.length} prompt\n\n---\n\n${sections.join(
    '\n---\n\n'
  )}`;
  triggerDownload(`kho-prompt-${date}.md`, md, 'text/markdown;charset=utf-8');
}
