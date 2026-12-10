import type { AppConfig, PromptItem, SortMode, TaskGroup, UiStyle } from '../../types/prompt';

export interface StatItem {
  name: string;
  count: number;
}

export interface TaskGroupStat {
  name: TaskGroup;
  count: number;
}

export interface WorkspaceViewProps {
  uiStyle: UiStyle;
  onChangeStyle: (s: UiStyle) => void;
  config: AppConfig;
  syncing: boolean;
  prompts: PromptItem[];
  filteredPrompts: PromptItem[];
  selectedPrompt: PromptItem | null;
  pinnedSet: Set<string>;
  pinnedCount: number;
  recommendedCount: number;
  onlyPinned: boolean;
  onlyRecommended: boolean;
  selectedTaskGroup: TaskGroup | null;
  selectedTags: string[];
  selectedOwner: string;
  searchQuery: string;
  sortMode: SortMode;
  taskGroupStats: TaskGroupStat[];
  tagStats: StatItem[];
  ownerStats: StatItem[];
  detailModalOpen: boolean;
  onSelectAll: () => void;
  onToggleOnlyPinned: () => void;
  onToggleOnlyRecommended: () => void;
  onSelectTaskGroup: (group: TaskGroup | null) => void;
  onToggleTag: (tag: string) => void;
  onSelectOwner: (owner: string) => void;
  onSearchChange: (q: string) => void;
  onSortChange: (s: SortMode) => void;
  onSelectPrompt: (prompt: PromptItem) => void;
  onOpenDetailModal: (prompt: PromptItem, options?: { focusVariables?: boolean }) => void;
  onSharePrompt: (prompt: PromptItem) => void;
  onTogglePin: (id: string) => void;
  onCopied: (label: string) => void;
  onCopyBlocked: (text: string, label: string) => void;
  onOpenPalette: () => void;
  onOpenManagement: () => void;
}
