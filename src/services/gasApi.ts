import type { AppConfig, PromptItem, UiStyle } from '../types/prompt';

const STORAGE_KEYS = {
  CONFIG: 'kho_prompt_config_v1',
  PROMPTS: 'kho_prompt_cache_v1',
  PINNED: 'kho_prompt_pinned_v1',
  LAST_SYNC: 'kho_prompt_last_sync_v1',
  UI_STYLE: 'kho_prompt_ui_style_v1',
};

const ENV_GAS_URL = (import.meta.env.VITE_GAS_URL as string | undefined) || '';

export function loadUiStyle(): UiStyle {
  const saved = localStorage.getItem(STORAGE_KEYS.UI_STYLE);
  if (saved === 'bento' || saved === 'editorial' || saved === 'journal') {
    return saved;
  }
  return 'bento';
}

export function saveUiStyle(style: UiStyle): void {
  localStorage.setItem(STORAGE_KEYS.UI_STYLE, style);
}

export function getDefaultConfig(): AppConfig {
  return {
    mode: ENV_GAS_URL ? 'gas' : 'local',
    gasUrl: ENV_GAS_URL,
    passcode: '',
    ownerName: '',
  };
}

export function loadConfig(): AppConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CONFIG);
    if (!raw) return getDefaultConfig();
    const parsed = JSON.parse(raw) as Partial<AppConfig>;
    const resolvedUrl = parsed.gasUrl || ENV_GAS_URL;
    const resolvedMode =
      parsed.mode === 'local' && !(!parsed.gasUrl && ENV_GAS_URL) ? 'local' : resolvedUrl ? 'gas' : 'local';
    return {
      mode: resolvedMode,
      gasUrl: resolvedUrl,
      passcode: parsed.passcode ?? '',
      ownerName: parsed.ownerName ?? '',
    };
  } catch {
    return getDefaultConfig();
  }
}

export function saveConfig(config: AppConfig): void {
  localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(config));
}

export function clearConfig(): void {
  localStorage.removeItem(STORAGE_KEYS.CONFIG);
}

export function loadCachedPrompts(): PromptItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROMPTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PromptItem[]) : [];
  } catch {
    return [];
  }
}

export function saveCachedPrompts(prompts: PromptItem[]): void {
  localStorage.setItem(STORAGE_KEYS.PROMPTS, JSON.stringify(prompts));
}

export function loadPinnedIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PINNED);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

export function savePinnedIds(ids: string[]): void {
  localStorage.setItem(STORAGE_KEYS.PINNED, JSON.stringify(ids));
}

export function loadLastSync(): string {
  return localStorage.getItem(STORAGE_KEYS.LAST_SYNC) || '';
}

export function saveLastSync(syncedAt: string): void {
  localStorage.setItem(STORAGE_KEYS.LAST_SYNC, syncedAt);
}

interface GasListResponse {
  ok: boolean;
  prompts?: PromptItem[];
  syncedAt?: string;
  error?: string;
}

interface GasMutateResponse {
  ok: boolean;
  prompt?: PromptItem;
  id?: string;
  syncedAt?: string;
  sheetName?: string;
  count?: number;
  writeProtected?: boolean;
  error?: string;
}

export async function fetchPromptsFromGas(
  gasUrl: string,
  passcode: string
): Promise<{ prompts: PromptItem[]; syncedAt: string }> {
  const cleanUrl = gasUrl.trim();
  if (!cleanUrl) {
    throw new Error('Chưa cấu hình URL Google Apps Script.');
  }
  const sep = cleanUrl.includes('?') ? '&' : '?';
  const url = `${cleanUrl}${sep}key=${encodeURIComponent(passcode)}`;

  const res = await fetch(url, { method: 'GET' });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: Không thể kết nối GAS Web App.`);
  }
  const data = (await res.json()) as GasListResponse;
  if (!data.ok) {
    throw new Error(data.error || 'Lỗi không xác định từ Google Apps Script.');
  }
  return {
    prompts: data.prompts || [],
    syncedAt: data.syncedAt || '',
  };
}

/**
 * Sends POST as text/plain;charset=utf-8 to avoid CORS preflight OPTIONS,
 * which Google Apps Script Web Apps do not handle natively.
 */
async function postToGas(
  gasUrl: string,
  payload: Record<string, unknown>
): Promise<GasMutateResponse> {
  const cleanUrl = gasUrl.trim();
  if (!cleanUrl) {
    throw new Error('Chưa cấu hình URL Google Apps Script.');
  }
  const res = await fetch(cleanUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: Ghi dữ liệu thất bại.`);
  }
  const data = (await res.json()) as GasMutateResponse;
  if (!data.ok) {
    throw new Error(data.error || 'Lỗi khi ghi vào Google Sheet.');
  }
  return data;
}

export async function pingGas(gasUrl: string, passcode: string) {
  return postToGas(gasUrl, { action: 'ping', key: passcode });
}

export async function verifyWriteInGas(gasUrl: string, passcode: string) {
  return postToGas(gasUrl, { action: 'verify_write', key: passcode });
}

export async function createPromptInGas(
  gasUrl: string,
  passcode: string,
  prompt: Omit<PromptItem, 'id' | 'updated_at'> & { id?: string }
): Promise<{ prompt: PromptItem; syncedAt: string }> {
  const res = await postToGas(gasUrl, {
    action: 'create',
    key: passcode,
    prompt,
  });
  if (!res.prompt) throw new Error('GAS không trả về prompt mới.');
  return { prompt: res.prompt, syncedAt: res.syncedAt || '' };
}

export async function updatePromptInGas(
  gasUrl: string,
  passcode: string,
  prompt: PromptItem
): Promise<{ prompt: PromptItem; syncedAt: string }> {
  const res = await postToGas(gasUrl, {
    action: 'update',
    key: passcode,
    prompt,
  });
  if (!res.prompt) throw new Error('GAS không trả về prompt đã sửa.');
  return { prompt: res.prompt, syncedAt: res.syncedAt || '' };
}

export async function deletePromptInGas(
  gasUrl: string,
  passcode: string,
  id: string
): Promise<{ id: string; syncedAt: string }> {
  const res = await postToGas(gasUrl, {
    action: 'delete',
    key: passcode,
    id,
  });
  return { id: res.id || id, syncedAt: res.syncedAt || '' };
}
