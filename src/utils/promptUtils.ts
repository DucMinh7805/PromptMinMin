import type { PromptItem, PromptMeta, PromptStatus, TaskGroup } from '../types/prompt';

export const TASK_GROUPS: TaskGroup[] = [
  'Soạn bài',
  'Đi lâm sàng',
  'Học AVCN',
  'Điện tim',
  'Làm quiz',
];

export function normalizeVietnamese(text: string): string {
  if (!text) return '';
  return text
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function toTokenSpace(normalizedText: string): string {
  return ` ${normalizedText.replace(/[^a-z0-9]+/g, ' ').trim()} `;
}

const SYNONYM_GROUPS: string[][] = [
  ['ecg', 'ekg', 'dien tam do', 'dien tim'],
  ['avcn', 'anh van chuyen nganh', 'tieng anh y khoa', 'cambridge medicine', 'medical english'],
  ['quiz', 'trac nghiem', 'mcq', 'cau hoi thi', 'lam quiz'],
  ['di lam sang', 'lam sang', 'di buong', 'benh an', 'hoi chung lam sang', 'di truc'],
  ['soan bai', 'tom tat bai', 'tai lieu hoc', 'bien soan'],
  ['ngoai khoa', 'ngoai benh ly', 'ngoai bl'],
  ['noi khoa', 'noi benh ly', 'noi bl'],
  ['cdha', 'chan doan hinh anh', 'x quang', 'ct', 'sieu am'],
  ['tu vung', 'goc tu', 'vocabulary'],
  ['khuyen dung', 'chuan', 'de xuat', 'minmin duyet'],
  ['ban cu', 'legacy', 'phien ban cu'],
];

const SYNONYM_PHRASE_SET = new Set(SYNONYM_GROUPS.flat());

interface CuratedPromptConfig {
  taskGroups: TaskGroup[];
  status: PromptStatus;
  purpose: string;
  replacedById?: string;
  isGeneralNonCore?: boolean;
}

const CURATED_BY_ID: Record<string, CuratedPromptConfig> = {
  'PRM-001': {
    taskGroups: ['Soạn bài', 'Làm quiz'],
    status: 'normal',
    purpose: 'Tổng hợp nhiều file PDF thành 1 bài học Notion 7 mục kèm case study và quiz.',
  },
  'PRM-002': {
    taskGroups: ['Soạn bài'],
    status: 'normal',
    purpose: 'Tóm tắt tài liệu Y khoa trung thành bản gốc cho Notebook hoặc sổ tay học.',
  },
  'PRM-003': {
    taskGroups: ['Soạn bài'],
    status: 'legacy',
    replacedById: 'PRM-006',
    purpose: 'Bản 8 phần cũ có công tắc đầu vào — nên ưu tiên dùng bản Notion nâng cao.',
  },
  'PRM-004': {
    taskGroups: ['Soạn bài'],
    status: 'normal',
    purpose: 'Chuyển văn bản sang Markdown sạch có icon để dán thẳng vào Notion, giữ nguyên văn.',
  },
  'PRM-005': {
    taskGroups: ['Soạn bài', 'Đi lâm sàng'],
    status: 'normal',
    purpose: 'Soạn bài Ngoại bệnh lý chi tiết kèm khung bẫy Ngoại khoa và case study.',
  },
  'PRM-006': {
    taskGroups: ['Soạn bài'],
    status: 'recommended',
    purpose: 'Soạn bài Nội – Ngoại bệnh lý chuẩn Notion chống trùng lặp, có Mermaid và Callout.',
  },
  'PRM-007': {
    taskGroups: ['Soạn bài', 'Đi lâm sàng'],
    status: 'recommended',
    purpose: 'Soạn bài Nội bệnh lý ôn thi A1.1, A2.1 gắn thực hành đi buồng và Notion.',
  },
  'PRM-008': {
    taskGroups: ['Đi lâm sàng'],
    status: 'recommended',
    purpose: 'Tóm tắt thực chiến bệnh lý và hội chứng lâm sàng để mang đi trực, đi buồng.',
  },
  'PRM-009': {
    taskGroups: ['Học AVCN'],
    status: 'recommended',
    purpose: 'Học tiếng Anh Y khoa Cambridge bản gọn 5 phần: gốc từ, lâm sàng và ghi nhớ nhanh.',
  },
  'PRM-010': {
    taskGroups: ['Học AVCN'],
    status: 'recommended',
    purpose: 'Hệ thống hóa từ vựng AVCN thành bảng theo gốc từ để học 1 hiểu 2.',
  },
  'PRM-011': {
    taskGroups: ['Học AVCN', 'Làm quiz'],
    status: 'recommended',
    purpose: 'Đóng vai giáo viên khảo bài từ vựng AVCN hỏi đáp 1-1 hai chiều.',
  },
  'PRM-012': {
    taskGroups: ['Làm quiz'],
    status: 'recommended',
    purpose: 'Tạo web trắc nghiệm Quiz 1 file HTML từ tài liệu ôn thi, hỗ trợ đa đáp án.',
  },
  'PRM-013': {
    taskGroups: ['Học AVCN'],
    status: 'legacy',
    replacedById: 'PRM-009',
    purpose: 'Bản Cambridge 8 phần đầy đủ cũ — nên ưu tiên dùng bản gọn 5 phần.',
  },
  'PRM-014': {
    taskGroups: ['Soạn bài'],
    status: 'normal',
    isGeneralNonCore: true,
    purpose: 'Soạn bài Pháp luật đại cương dễ hiểu cho sinh viên Y kèm case và quiz.',
  },
  'PRM-015': {
    taskGroups: ['Điện tim', 'Soạn bài'],
    status: 'recommended',
    purpose: 'Soạn bài và hệ thống hóa cách đọc điện tâm đồ (ECG) cơ bản theo tài liệu.',
  },
};

function deriveFallbackPurpose(prompt: PromptItem): string {
  const raw = (prompt.prompt_content || '').trim();
  if (!raw) return 'Mẫu prompt hỗ trợ học tập và thực hành Y khoa.';

  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => {
      if (!l) return false;
      if (/^[━─\-=*#]{3,}$/.test(l)) return false;
      if (/^\[?(công tắc|đầu vào|nguyên tắc)/i.test(l)) return false;
      if (/^📌/.test(l)) return false;
      if (/^-\s*tuyệt đối trung thành/i.test(l)) return false;
      return true;
    });

  const candidate = (lines[0] || prompt.title || 'Mẫu prompt Y khoa.')
    .replace(/^(vai trò|nhiệm vụ|mục tiêu|cho notebook)\s*:\s*/i, '')
    .trim();

  if (candidate.length <= 120) return candidate;
  return `${candidate.slice(0, 117).trimEnd()}...`;
}

function inferTaskGroupsFromText(prompt: PromptItem): TaskGroup[] {
  const text = normalizeVietnamese(`${prompt.title} ${prompt.tags} ${prompt.prompt_content}`);
  const padded = toTokenSpace(text);
  const groups: TaskGroup[] = [];

  if (
    padded.includes(' ecg ') ||
    padded.includes(' ekg ') ||
    padded.includes(' dien tam do ') ||
    padded.includes(' dien tim ')
  ) {
    groups.push('Điện tim');
  }
  if (
    padded.includes(' avcn ') ||
    padded.includes(' cambridge ') ||
    padded.includes(' tieng anh ') ||
    padded.includes(' tu vung ')
  ) {
    groups.push('Học AVCN');
  }
  if (
    padded.includes(' quiz ') ||
    padded.includes(' trac nghiem ') ||
    padded.includes(' khao bai ')
  ) {
    groups.push('Làm quiz');
  }
  if (
    padded.includes(' lam sang ') ||
    padded.includes(' di buong ') ||
    padded.includes(' hoi chung ') ||
    padded.includes(' benh an ')
  ) {
    groups.push('Đi lâm sàng');
  }
  if (
    groups.length === 0 ||
    padded.includes(' soan ') ||
    padded.includes(' notion ') ||
    padded.includes(' markdown ') ||
    padded.includes(' notebook ')
  ) {
    groups.push('Soạn bài');
  }

  return Array.from(new Set(groups));
}

export function getPromptMeta(prompt: PromptItem): PromptMeta {
  const idKey = (prompt.id || '').trim().toUpperCase();
  const curated = CURATED_BY_ID[idKey];
  const rawTags = parseTags(prompt.tags);
  const normalizedTags = rawTags.map((t) => normalizeVietnamese(t));

  // Explicit tags from Sheet override/extend defaults
  let status: PromptStatus = curated?.status ?? 'normal';
  if (normalizedTags.some((t) => t === 'ban cu' || t === 'legacy' || t === 'cu')) {
    status = 'legacy';
  } else if (
    normalizedTags.some((t) => t === 'khuyen dung' || t === 'recommended' || t === 'duyet')
  ) {
    status = 'recommended';
  } else if (!curated) {
    const titleNorm = normalizeVietnamese(prompt.title);
    if (titleNorm.includes('ban cu') || titleNorm.includes('8 phan + cau hoi thi')) {
      status = 'legacy';
    }
  }

  const explicitGroups: TaskGroup[] = [];
  for (const nt of normalizedTags) {
    if (nt === 'soan bai') explicitGroups.push('Soạn bài');
    else if (nt === 'di lam sang' || nt === 'lam sang') explicitGroups.push('Đi lâm sàng');
    else if (nt === 'hoc avcn' || nt === 'avcn' || nt === 'tieng anh y khoa') explicitGroups.push('Học AVCN');
    else if (nt === 'dien tim' || nt === 'ecg' || nt === 'dien tam do') explicitGroups.push('Điện tim');
    else if (nt === 'lam quiz' || nt === 'quiz' || nt === 'trac nghiem') explicitGroups.push('Làm quiz');
  }

  const taskGroups =
    explicitGroups.length > 0
      ? Array.from(new Set(explicitGroups))
      : curated?.taskGroups ?? inferTaskGroupsFromText(prompt);

  const isGeneralNonCore =
    curated?.isGeneralNonCore ??
    normalizeVietnamese(prompt.title).includes('phap luat dai cuong');

  return {
    taskGroups,
    status,
    purpose: curated?.purpose ?? deriveFallbackPurpose(prompt),
    replacedById: curated?.replacedById,
    isGeneralNonCore,
  };
}

export function hasPromptVariables(prompt: PromptItem): boolean {
  return parseChangeTargets(prompt.variables).length > 0;
}

export function matchesPromptSearch(prompt: PromptItem, query: string): boolean {
  const nq = normalizeVietnamese(query);
  if (!nq) return true;

  const meta = getPromptMeta(prompt);
  const statusWords =
    meta.status === 'recommended'
      ? 'khuyen dung'
      : meta.status === 'legacy'
        ? 'ban cu'
        : '';

  const baseRaw = normalizeVietnamese(
    [
      prompt.id,
      prompt.title,
      prompt.tags,
      meta.taskGroups.join(' '),
      statusWords,
      meta.purpose,
      prompt.prompt_content,
      prompt.owner,
    ].join(' ')
  );

  const baseTokenSpace = toTokenSpace(baseRaw);

  // Expand synonyms only when a group's term actually appears in this prompt
  const extraSynonyms: string[] = [];
  for (const group of SYNONYM_GROUPS) {
    const hasMatch = group.some((term) => {
      const paddedTerm = ` ${term} `;
      return baseTokenSpace.includes(paddedTerm) || (term.length >= 6 && baseRaw.includes(term));
    });
    if (hasMatch) {
      extraSynonyms.push(...group);
    }
  }

  const expandedRaw = extraSynonyms.length > 0 ? `${baseRaw} ${extraSynonyms.join(' ')}` : baseRaw;
  const expandedTokenSpace = toTokenSpace(expandedRaw);

  if (expandedRaw.includes(nq) || expandedTokenSpace.includes(` ${nq} `)) {
    return true;
  }

  // Keep known multi-word synonym phrases (like "dien tim") intact so they don't split into "dien" + "tim"
  if (SYNONYM_PHRASE_SET.has(nq)) {
    return false;
  }

  const tokens = nq.split(' ').filter(Boolean);
  if (tokens.length > 1) {
    return tokens.every((tok) => expandedRaw.includes(tok));
  }

  return false;
}

export function buildShareUrl(promptId: string): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('prompt', promptId);
  return url.toString();
}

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
  if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall back to execCommand below
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '0';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return Boolean(ok);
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
