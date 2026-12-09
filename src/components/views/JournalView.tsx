import { useMemo, useState, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowCounterClockwise,
  ArrowsClockwise,
  BookOpenText,
  Check,
  CopySimple,
  GearSix,
  Hash,
  Heart,
  Heartbeat,
  List,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Star,
  Trash,
  User,
  X,
} from '@phosphor-icons/react';
import {
  buildRenderSegments,
  copyToClipboard,
  extractVariables,
  formatDisplayDate,
  interpolateVariables,
  parseTags,
} from '../../utils/promptUtils';
import {
  EtherealMLogo,
  JournalNotebookDoodle,
  MedicalClipboardDoodle,
  MedicalPotionDoodle,
} from '../MedicalStickers';
import { StyleSwitcher } from '../common/StyleSwitcher';
import type { WorkspaceViewProps } from './viewTypes';

function renderVars(text: string, values: Record<string, string>): ReactNode[] {
  return buildRenderSegments(text, values).map((seg, idx) =>
    seg.status === 'filled' ? (
      <span
        key={idx}
        className="px-1.5 py-0.5 mx-0.5 rounded-md bg-[#DBEAFE] text-[#1E40AF] ring-1 ring-[#93C5FD] font-semibold text-[13px]"
      >
        {seg.text}
      </span>
    ) : seg.status === 'pending' ? (
      <span
        key={idx}
        className="px-1.5 py-0.5 mx-0.5 rounded-md bg-[#F2E5DC] text-[#7A3528] font-mono text-[12.5px]"
      >
        {seg.text}
      </span>
    ) : (
      <span key={idx}>{seg.text}</span>
    )
  );
}

export function JournalView(props: WorkspaceViewProps) {
  const {
    uiStyle,
    onChangeStyle,
    config,
    syncing,
    prompts,
    filteredPrompts,
    selectedPrompt,
    pinnedSet,
    pinnedCount,
    onlyPinned,
    selectedTags,
    selectedOwner,
    searchQuery,
    sortMode,
    tagStats,
    ownerStats,
    onSelectAll,
    onToggleOnlyPinned,
    onToggleTag,
    onSelectOwner,
    onSearchChange,
    onSortChange,
    onSelectPrompt,
    onOpenCreate,
    onOpenEdit,
    onDelete,
    onTogglePin,
    onCopied,
    onSync,
    onOpenPalette,
    onOpenSettings,
  } = props;

  const [mobileMenu, setMobileMenu] = useState(false);
  const [mobileReader, setMobileReader] = useState(false);
  const [prevPromptId, setPrevPromptId] = useState<string | null>(selectedPrompt?.id ?? null);
  const [varValues, setVarValues] = useState<Record<string, string>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const currentPromptId = selectedPrompt?.id ?? null;
  if (currentPromptId !== prevPromptId) {
    setPrevPromptId(currentPromptId);
    setVarValues({});
    setConfirmDelete(false);
  }

  const isAll = !onlyPinned && selectedTags.length === 0 && !selectedOwner;

  const activeTags = useMemo(
    () => parseTags(selectedPrompt?.tags || ''),
    [selectedPrompt?.tags]
  );
  const activeVars = useMemo(
    () => extractVariables(selectedPrompt?.prompt_content || ''),
    [selectedPrompt?.prompt_content]
  );
  const finalText = useMemo(
    () => interpolateVariables(selectedPrompt?.prompt_content || '', varValues),
    [selectedPrompt?.prompt_content, varValues]
  );

  async function handleCopy(text: string, id: string, label: string) {
    const ok = await copyToClipboard(text);
    if (!ok) return;
    setCopiedId(id);
    onCopied(label);
    setTimeout(() => setCopiedId(null), 1500);
  }

  const sidebarContent = (
    <div className="h-full w-[212px] bg-[#FFFDFB] border-r border-[#EFE5DD] flex flex-col select-none">
      {/* Brand */}
      <div className="p-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <EtherealMLogo size={36} variant="rose" />
          <div className="min-w-0">
            <div className="text-sm font-bold text-[#2B2523] truncate">Kho Prompt Y Khoa</div>
            <div className="text-[11px] text-[#8A7E77] truncate">
              {config.mode === 'gas' ? 'Đồng bộ Google Sheet' : 'Lưu cục bộ'}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenu(false)}
          className="lg:hidden p-1 text-[#8A7E77]"
        >
          <X size={16} />
        </button>
      </div>

      {/* Nav */}
      <div className="flex-1 overflow-y-auto px-3 py-1 space-y-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              onSelectAll();
              setMobileMenu(false);
            }}
            className={`w-full px-3 py-2 rounded-xl flex items-center justify-between text-[13px] transition cursor-pointer ${
              isAll
                ? 'bg-[#FFE4EA]/80 text-[#BE123C] font-semibold'
                : 'text-[#5C514B] hover:bg-[#F7EFEA]'
            }`}
          >
            <span className="inline-flex items-center gap-2.5">
              <BookOpenText size={16} />
              Tất cả Prompt
            </span>
            <span className="text-xs opacity-70">{prompts.length}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onToggleOnlyPinned();
              setMobileMenu(false);
            }}
            className={`w-full px-3 py-2 rounded-xl flex items-center justify-between text-[13px] transition cursor-pointer ${
              onlyPinned
                ? 'bg-[#FFE4EA]/80 text-[#BE123C] font-semibold'
                : 'text-[#5C514B] hover:bg-[#F7EFEA]'
            }`}
          >
            <span className="inline-flex items-center gap-2.5">
              <Star size={16} weight={onlyPinned ? 'fill' : 'regular'} className="text-[#F59E0B]" />
              Đã lưu / Yêu thích
            </span>
            <span className="text-xs opacity-70">{pinnedCount}</span>
          </button>
        </div>

        {/* Tags */}
        {tagStats.length > 0 && (
          <div>
            <div className="px-3 mb-1.5 text-[11px] font-semibold text-[#9B8E86]">
              Chuyên khoa / Tags
            </div>
            <div className="space-y-1">
              {tagStats.map((t) => {
                const active = selectedTags.includes(t.name);
                return (
                  <button
                    key={t.name}
                    type="button"
                    onClick={() => {
                      onToggleTag(t.name);
                      setMobileMenu(false);
                    }}
                    className={`w-full px-3 py-1.5 rounded-xl flex items-center justify-between text-[12.5px] transition cursor-pointer ${
                      active
                        ? 'bg-[#E0F2FE] text-[#0369A1] font-semibold'
                        : 'text-[#5C514B] hover:bg-[#F7EFEA]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <Heartbeat size={14} className="text-[#F43F5E] shrink-0" />
                      <span className="truncate">{t.name}</span>
                    </span>
                    <span className="text-[11px] opacity-65">{t.count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Owners */}
        {ownerStats.length > 0 && (
          <div>
            <div className="px-3 mb-1.5 text-[11px] font-semibold text-[#9B8E86]">Người đóng góp</div>
            <div className="space-y-1">
              {ownerStats.map((o) => {
                const active = selectedOwner === o.name;
                return (
                  <button
                    key={o.name}
                    type="button"
                    onClick={() => {
                      onSelectOwner(active ? '' : o.name);
                      setMobileMenu(false);
                    }}
                    className={`w-full px-3 py-1.5 rounded-xl flex items-center justify-between text-[12.5px] transition cursor-pointer ${
                      active
                        ? 'bg-[#FFE4EA] text-[#BE123C] font-semibold'
                        : 'text-[#5C514B] hover:bg-[#F7EFEA]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <User size={14} className="shrink-0" />
                      <span className="truncate">{o.name}</span>
                    </span>
                    <span className="text-[11px] opacity-65">{o.count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom buttons */}
      <div className="p-3 space-y-2 border-t border-[#F2E9E1]">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={onOpenCreate}
          className="w-full py-2.5 px-3 rounded-xl border border-dashed border-[#E2C8BC] bg-[#FFF8F4] hover:bg-[#FFE4EA]/50 text-[#5C514B] text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
        >
          <Plus size={14} weight="bold" className="text-[#E11D48]" />
          Đóng góp prompt mới
        </motion.button>

        <div className="flex items-center gap-1.5">
          {config.mode === 'gas' && (
            <button
              type="button"
              disabled={syncing}
              onClick={onSync}
              className="flex-1 py-2 px-2.5 rounded-xl bg-[#F7EFEA] hover:bg-[#EFE3DC] text-[#5C514B] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowsClockwise size={14} className={syncing ? 'animate-spin' : ''} />
              <span>Đồng bộ</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex-1 py-2 px-2.5 rounded-xl bg-[#F7EFEA] hover:bg-[#EFE3DC] text-[#5C514B] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <GearSix size={14} />
            <span>Cài đặt</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col bg-[#FBF7F4] text-[#2B2523] overflow-hidden">
      {/* Top Bar with Style Switcher */}
      <header className="h-13 px-2.5 sm:px-4 bg-[#FFFDFB] border-b border-[#EFE5DD] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenu(true)}
            aria-label="Mở menu"
            className="lg:hidden p-1.5 rounded-lg text-[#6E625B] hover:bg-[#F7EFEA] shrink-0"
          >
            <List size={18} />
          </button>
          <span className="lg:hidden">
            <EtherealMLogo size={28} variant="rose" />
          </span>
          <span className="text-xs font-medium text-[#8A7E77] hidden md:inline shrink-0">
            Phong cách:
          </span>
          <StyleSwitcher value={uiStyle} onChange={onChangeStyle} />
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {config.mode === 'gas' && (
            <button
              type="button"
              disabled={syncing}
              onClick={onSync}
              aria-label="Đồng bộ Sheet"
              title="Đồng bộ Sheet"
              className="lg:hidden p-1.5 rounded-full bg-[#F7EFEA] hover:bg-[#EFE3DC] text-[#5C514B] cursor-pointer"
            >
              <ArrowsClockwise size={15} className={syncing ? 'animate-spin' : ''} />
            </button>
          )}
          <button
            type="button"
            onClick={onOpenPalette}
            className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F7EFEA] hover:bg-[#EFE3DC] text-xs text-[#6E625B] cursor-pointer"
          >
            <MagnifyingGlass size={14} />
            <span>Tìm nhanh</span>
            <kbd className="text-[10px] font-mono bg-white px-1.5 rounded border border-[#E7DDD5]">
              Ctrl K
            </kbd>
          </button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={onOpenCreate}
            className="px-2.5 sm:px-3.5 py-1.5 rounded-full bg-[#F43F5E] hover:bg-[#E11D48] text-white text-xs font-semibold inline-flex items-center gap-1 shadow-[0_2px_8px_rgba(244,63,94,0.25)] cursor-pointer"
          >
            <Plus size={14} weight="bold" />
            <span className="sm:hidden">Mới</span>
            <span className="hidden sm:inline">Tạo Prompt</span>
          </motion.button>
        </div>
      </header>

      {/* Main 3-Column Body */}
      <div className="flex-1 min-h-0 flex">
        <aside className="hidden lg:block h-full shrink-0">{sidebarContent}</aside>
        {mobileMenu && (
          <div className="fixed inset-0 z-40 lg:hidden flex">
            <div className="fixed inset-0 bg-black/25" onClick={() => setMobileMenu(false)} />
            <div className="relative z-10 h-full">{sidebarContent}</div>
          </div>
        )}

        {/* Middle List Column */}
        <div
          className={`w-full md:w-[300px] lg:w-[320px] shrink-0 h-full flex flex-col border-r border-[#EFE5DD] bg-[#FAF4EF]/70 ${
            mobileReader ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="p-3.5 space-y-2.5 shrink-0">
            <div className="relative">
              <MagnifyingGlass
                size={15}
                className="text-[#9B8E86] absolute left-3.5 top-1/2 -translate-y-1/2"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Tìm kiếm prompt y khoa..."
                className="w-full h-9.5 pl-9.5 pr-8 text-xs rounded-xl bg-white border border-[#EAE0D8] focus:outline-none focus:border-[#F43F5E] transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9B8E86]"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {(
                [
                  { id: 'updated_desc', label: 'Mới nhất' },
                  { id: 'pinned_first', label: 'Ghim đầu' },
                  { id: 'title_asc', label: 'A → Z' },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onSortChange(s.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition cursor-pointer ${
                    sortMode === s.id
                      ? 'bg-white border-[#F43F5E]/40 text-[#BE123C]'
                      : 'bg-white/60 border-[#EAE0D8] text-[#7A6F68] hover:bg-white'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3.5 pb-4 space-y-2.5">
            {filteredPrompts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#EFE5DD] p-6 text-center flex flex-col items-center space-y-2.5 mt-4">
                <MedicalPotionDoodle size={76} />
                <p className="text-xs font-semibold text-[#2B2523]">
                  {prompts.length === 0 ? 'Chưa có prompt nào' : 'Không tìm thấy prompt phù hợp'}
                </p>
                <p className="text-[11px] text-[#8A7E77] leading-relaxed">
                  {prompts.length === 0 ? (
                    <>
                      Bấm <strong>Tạo Prompt</strong> hoặc dán vào Google Sheet rồi bấm{' '}
                      <strong>Đồng bộ</strong> nhé.
                    </>
                  ) : (
                    'Thử đổi từ khóa hoặc xóa bộ lọc đang chọn.'
                  )}
                </p>
                {prompts.length > 0 && (
                  <button
                    type="button"
                    onClick={onSelectAll}
                    className="px-3.5 py-1.5 rounded-full bg-[#FFE4EA] text-[#BE123C] text-xs font-semibold cursor-pointer"
                  >
                    Xóa bộ lọc
                  </button>
                )}
              </div>
            ) : (
              filteredPrompts.map((p, idx) => {
                const active = selectedPrompt?.id === p.id;
                const tags = parseTags(p.tags);
                return (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -1 }}
                    transition={{ duration: 0.18, delay: Math.min(idx * 0.025, 0.15) }}
                    onClick={() => {
                      onSelectPrompt(p);
                      setVarValues({});
                      setConfirmDelete(false);
                      setMobileReader(true);
                    }}
                    className={`p-4 rounded-2xl border transition cursor-pointer ${
                      active
                        ? 'bg-white border-[#F43F5E] shadow-[0_4px_14px_rgba(244,63,94,0.1)]'
                        : 'bg-white border-[#EFE5DD] hover:border-[#DECFC4] shadow-[0_1px_3px_rgba(43,37,35,0.03)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {tags.slice(0, 2).map((t, i) => (
                          <span
                            key={t}
                            className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${
                              i % 2 === 0
                                ? 'bg-[#FFE4EA] text-[#BE123C]'
                                : 'bg-[#E0F2FE] text-[#0369A1]'
                            }`}
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      {pinnedSet.has(p.id) && (
                        <Heart size={14} weight="fill" className="text-[#F43F5E] shrink-0" />
                      )}
                    </div>

                    <h3 className="text-sm font-bold text-[#2B2523] mb-1 line-clamp-1">
                      {p.title || '(Chưa đặt tên)'}
                    </h3>
                    <p className="text-xs text-[#7A6F68] line-clamp-2 leading-relaxed">
                      {p.prompt_content}
                    </p>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Detail Card */}
        <div
          className={`flex-1 min-w-0 h-full p-3.5 sm:p-5 lg:p-6 overflow-y-auto ${
            mobileReader ? 'block' : 'hidden md:block'
          }`}
        >
          <AnimatePresence mode="wait">
            {!selectedPrompt ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="h-full bg-white rounded-3xl border border-[#EFE5DD] p-8 flex flex-col items-center justify-center text-center shadow-[0_4px_20px_rgba(43,37,35,0.04)]"
              >
                <MedicalClipboardDoodle size={112} />
                <h2 className="mt-3 text-xl font-bold text-[#2B2523]">
                  {prompts.length === 0
                    ? 'Sổ tay Prompt Y Khoa sẵn sàng'
                    : 'Không có prompt khớp bộ lọc'}
                </h2>
                <p className="mt-1.5 text-xs text-[#8A7E77] max-w-sm leading-relaxed">
                  {prompts.length === 0 ? (
                    <>
                      Thêm prompt mới hoặc dán dữ liệu vào tab <strong>Prompts</strong> trên
                      Google Sheet để xem và dùng nhanh tại đây.
                    </>
                  ) : (
                    'Hiện có bộ lọc hoặc từ khóa đang không khớp với prompt nào.'
                  )}
                </p>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={prompts.length === 0 ? onOpenCreate : onSelectAll}
                  className="mt-5 px-5 py-2.5 rounded-xl bg-[#F43F5E] hover:bg-[#E11D48] text-white text-xs font-semibold inline-flex items-center gap-2 shadow-[0_3px_12px_rgba(244,63,94,0.28)] cursor-pointer"
                >
                  {prompts.length === 0 ? (
                    <>
                      <Plus size={15} weight="bold" />
                      Tạo Prompt đầu tiên
                    </>
                  ) : (
                    'Xem tất cả Prompt'
                  )}
                </motion.button>
              </motion.div>
            ) : (
              <motion.div
                key={selectedPrompt.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-3xl border border-[#EFE5DD] p-5 sm:p-7 lg:p-8 shadow-[0_4px_20px_rgba(43,37,35,0.04)] w-full max-w-[1280px] mx-auto space-y-5"
              >
                {/* Mobile back + Edit/Delete */}
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setMobileReader(false)}
                    className="md:hidden text-xs font-semibold text-[#6E625B] px-2.5 py-1 rounded-lg bg-[#F7EFEA]"
                  >
                    ← Danh sách
                  </button>
                  <span className="text-[11px] font-mono text-[#9B8E86] hidden md:inline">
                    {selectedPrompt.id}
                  </span>

                  <div className="flex items-center gap-1.5 flex-wrap justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(finalText, selectedPrompt.id, selectedPrompt.title)
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition ${
                        copiedId === selectedPrompt.id
                          ? 'bg-[#2563EB] text-white'
                          : 'bg-[#FFE4EA] text-[#BE123C] hover:bg-[#FECDD6]'
                      }`}
                    >
                      {copiedId === selectedPrompt.id ? (
                        <Check size={13} weight="bold" />
                      ) : (
                        <CopySimple size={13} />
                      )}
                      <span>{copiedId === selectedPrompt.id ? 'Đã chép' : 'Sao chép'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onTogglePin(selectedPrompt.id)}
                      aria-label="Yêu thích"
                      className={`p-1.5 rounded-lg transition cursor-pointer ${
                        pinnedSet.has(selectedPrompt.id)
                          ? 'bg-[#FFE4EA] text-[#E11D48]'
                          : 'text-[#6E625B] hover:bg-[#F7EFEA]'
                      }`}
                    >
                      <Heart
                        size={14}
                        weight={pinnedSet.has(selectedPrompt.id) ? 'fill' : 'regular'}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenEdit(selectedPrompt)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs text-[#6E625B] hover:bg-[#F7EFEA] cursor-pointer"
                    >
                      <PencilSimple size={14} />
                      <span className="hidden sm:inline">Sửa</span>
                    </button>
                    {!confirmDelete ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(true)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-[#BE123C] hover:bg-[#FFE4EA] cursor-pointer"
                      >
                        <Trash size={14} />
                        Xóa
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 bg-[#FFE4EA] px-2.5 py-1 rounded-lg text-xs">
                        <button
                          type="button"
                          onClick={async () => {
                            await onDelete(selectedPrompt.id);
                            setConfirmDelete(false);
                            setMobileReader(false);
                          }}
                          className="font-semibold text-[#BE123C] cursor-pointer"
                        >
                          Xác nhận xóa
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(false)}
                          className="text-[#6E625B] cursor-pointer"
                        >
                          Hủy
                        </button>
                      </span>
                    )}
                  </div>
                </div>

                {/* Centered Doodle & Title */}
                <div className="flex flex-col items-center text-center space-y-2.5">
                  <JournalNotebookDoodle />
                  <h1 className="text-xl sm:text-2xl font-bold text-[#2B2523] leading-snug">
                    {selectedPrompt.title}
                  </h1>
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {activeTags.map((t) => (
                      <span
                        key={t}
                        className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FFE4EA] text-[#BE123C]"
                      >
                        <Hash size={10} className="inline mr-0.5" />
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="text-xs text-[#8A7E77]">
                    {selectedPrompt.owner && <span>Người tạo: {selectedPrompt.owner}</span>}
                    {selectedPrompt.updated_at && (
                      <span> · Cập nhật: {formatDisplayDate(selectedPrompt.updated_at)}</span>
                    )}
                  </div>
                </div>

                {/* Prompt Content Box */}
                <div className="rounded-2xl bg-[#FBF7F4] border border-[#EFE3DA] p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FFE4EA] text-[#BE123C] text-[10.5px] font-bold tracking-wider uppercase">
                      Nội dung prompt
                    </span>
                    {activeVars.length > 0 && Object.values(varValues).some(Boolean) && (
                      <button
                        type="button"
                        onClick={() => setVarValues({})}
                        className="inline-flex items-center gap-1 text-xs text-[#8A7E77] hover:text-[#2B2523] cursor-pointer"
                      >
                        <ArrowCounterClockwise size={13} />
                        Xóa biến
                      </button>
                    )}
                  </div>

                  {activeVars.length > 0 && (
                    <div className="space-y-2 pb-2.5 border-b border-[#EFE3DA]">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-[11px] font-semibold text-[#7A6F68]">
                          Điền nhanh trước khi sao chép ({activeVars.length} mục — tự cập nhật ngay bên dưới):
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
                        {activeVars.map((v) => (
                          <div key={v}>
                            <label className="block text-[11px] font-medium text-[#7A3528] mb-1 truncate">
                              {v}
                            </label>
                            <input
                              type="text"
                              value={varValues[v] || ''}
                              onChange={(e) =>
                                setVarValues((prev) => ({ ...prev, [v]: e.target.value }))
                              }
                              placeholder={`Nhập ${v}...`}
                              className="w-full h-9 px-3 text-xs rounded-xl bg-white border border-[#E7DDD5] focus:outline-none focus:border-[#F43F5E]"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="text-[14px] leading-[1.75] text-[#2B2523] whitespace-pre-wrap break-words select-text">
                    {renderVars(selectedPrompt.prompt_content, varValues)}
                  </div>
                </div>

                {/* Big Coral Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() =>
                      handleCopy(finalText, selectedPrompt.id, selectedPrompt.title)
                    }
                    className={`py-3 px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 text-white shadow-[0_3px_12px_rgba(244,63,94,0.28)] cursor-pointer ${
                      copiedId === selectedPrompt.id
                        ? 'bg-[#2563EB]'
                        : 'bg-[#F43F5E] hover:bg-[#E11D48]'
                    }`}
                  >
                    {copiedId === selectedPrompt.id ? (
                      <Check size={16} weight="bold" />
                    ) : (
                      <CopySimple size={16} />
                    )}
                    <span>
                      {copiedId === selectedPrompt.id ? 'Đã sao chép!' : 'Sao chép Prompt'}
                    </span>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onTogglePin(selectedPrompt.id)}
                    className={`py-3 px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 border transition cursor-pointer ${
                      pinnedSet.has(selectedPrompt.id)
                        ? 'bg-[#FFE4EA] border-[#FDA4AF] text-[#BE123C]'
                        : 'bg-[#FFF5F7] border-[#FDE2E7] text-[#9F1239] hover:bg-[#FFE4EA]'
                    }`}
                  >
                    <Star
                      size={16}
                      weight={pinnedSet.has(selectedPrompt.id) ? 'fill' : 'regular'}
                    />
                    <span>
                      {pinnedSet.has(selectedPrompt.id)
                        ? 'Đã lưu vào ưa thích'
                        : 'Lưu vào mục ưa thích'}
                    </span>
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
