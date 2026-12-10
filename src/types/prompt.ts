export interface PromptItem {
  id: string;
  title: string;
  tags: string;
  prompt_content: string;
  owner: string;
  updated_at: string;
  variables?: string;
}

export type TaskGroup =
  | 'Soạn bài'
  | 'Đi lâm sàng'
  | 'Học AVCN'
  | 'Điện tim'
  | 'Làm quiz';

export type PromptStatus = 'recommended' | 'legacy' | 'normal';

export interface PromptMeta {
  taskGroups: TaskGroup[];
  status: PromptStatus;
  purpose: string;
  replacedById?: string;
  isGeneralNonCore?: boolean;
}

export type AppMode = 'gas' | 'local';
export type UiStyle = 'journal' | 'bento' | 'editorial';
export type SortMode = 'pinned_first' | 'updated_desc' | 'title_asc';

export interface AppConfig {
  mode: AppMode;
  gasUrl: string;
  passcode: string;
  ownerName: string;
}
