import type { AppConfig, PromptItem, SortMode, UiStyle } from '../../types/prompt';

export interface StatItem {
  name: string;
  count: number;
}

export interface WorkspaceViewProps {
  uiStyle: UiStyle;
  onChangeStyle: (s: UiStyle) => void;
  config: AppConfig;
  syncing: boolean;
  lastSync: string;
  prompts: PromptItem[];
  filteredPrompts: PromptItem[];
  selectedPrompt: PromptItem | null;
  pinnedSet: Set<string>;
  pinnedCount: number;
  onlyPinned: boolean;
  selectedTags: string[];
  selectedOwner: string;
  searchQuery: string;
  sortMode: SortMode;
  tagStats: StatItem[];
  ownerStats: StatItem[];
  onSelectAll: () => void;
  onToggleOnlyPinned: () => void;
  onToggleTag: (tag: string) => void;
  onSelectOwner: (owner: string) => void;
  onSearchChange: (q: string) => void;
  onSortChange: (s: SortMode) => void;
  onSelectPrompt: (prompt: PromptItem) => void;
  onOpenDetailModal: (prompt: PromptItem) => void;
  onOpenCreate: () => void;
  onOpenEdit: (prompt: PromptItem) => void;
  onDuplicate: (prompt: PromptItem) => void;
  onDelete: (id: string) => Promise<void>;
  onTogglePin: (id: string) => void;
  onCopied: (label: string) => void;
  onSync: () => void;
  onOpenPalette: () => void;
  onOpenSettings: () => void;
}
