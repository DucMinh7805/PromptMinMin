export interface PromptItem {
  id: string;
  title: string;
  tags: string;
  prompt_content: string;
  owner: string;
  updated_at: string;
  variables?: string;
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
