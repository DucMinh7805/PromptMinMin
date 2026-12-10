import { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  BookOpenText,
  Check,
  CopySimple,
  Heart,
  Heartbeat,
  List,
  MagnifyingGlass,
  SealCheck,
  ShareNetwork,
  ShieldCheck,
  Star,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
import {
  applyTargetReplacements,
  copyToClipboard,
  formatDisplayDate,
  getPromptMeta,
  parseChangeTargets,
} from '../../utils/promptUtils';
import {
  EtherealMLogo,
  JournalNotebookDoodle,
  MedicalClipboardDoodle,
  MedicalPotionDoodle,
} from '../MedicalStickers';
import { PromptBodyRenderer, QuickReplacePanel } from '../common/QuickReplacePanel';
import { StyleSwitcher } from '../common/StyleSwitcher';
import type { WorkspaceViewProps } from './viewTypes';

export function JournalView(props: WorkspaceViewProps) {
  const {
    uiStyle,
    onChangeStyle,
    config,
    prompts,
    filteredPrompts,
    selectedPrompt,
    pinnedSet,
    pinnedCount,
    recommendedCount,
    onlyPinned,
    onlyRecommended,
    selectedTaskGroup,
    selectedTags,
    selectedOwner,
    searchQuery,
    sortMode,
    taskGroupStats,
    onSelectAll,
    onToggleOnlyPinned,
    onToggleOnlyRecommended,
    onSelectTaskGroup,
    onSearchChange,
    onSortChange,
    onSelectPrompt,
    onSharePrompt,
    onTogglePin,
    onCopied,
    onCopyBlocked,
    onOpenPalette,
    onOpenManagement,
  } = props;

  const [mobileMenu, setMobileMenu] = useState(false);
  const [mobileReader, setMobileReader] = useState(false);
  const [prevPromptId, setPrevPromptId] = useState<string | null>(selectedPrompt?.id ?? null);
  const [replacements, setReplacements] = useState<Record<string, string>>({});
  const [copiedKind, setCopiedKind] = useState<'filled' | 'raw' | null>(null);
  const listScrollRef = useRef<HTMLDivElement>(null);
  const savedListScrollRef = useRef(0);

  const currentPromptId = selectedPrompt?.id ?? null;
  if (currentPromptId !== prevPromptId) {
    setPrevPromptId(currentPromptId);
    setReplacements({});
    setCopiedKind(null);
  }

  const isAll =
    !onlyPinned &&
    !onlyRecommended &&
    !selectedTaskGroup &&
    selectedTags.length === 0 &&
    !selectedOwner;

  const selectedMeta = useMemo(
    () => (selectedPrompt ? getPromptMeta(selectedPrompt) : null),
    [selectedPrompt]
  );

  const activeTargets = useMemo(
    () => parseChangeTargets(selectedPrompt?.variables),
    [selectedPrompt?.variables]
  );
  const hasVariables = activeTargets.length > 0;
  const filledCount = activeTargets.filter((t) => Boolean(replacements[t]?.trim())).length;

  const finalPromptText = useMemo(
    () =>
      selectedPrompt
        ? applyTargetReplacements(selectedPrompt.prompt_content, activeTargets, replacements)
        : '',
    [selectedPrompt, activeTargets, replacements]
  );

  async function handleCopy(text: string, kind: 'filled' | 'raw', label: string) {
    const ok = await copyToClipboard(text);
    if (!ok) {
      onCopyBlocked(text, label);
      return;
    }
    setCopiedKind(kind);
    onCopied(label);
    setTimeout(() => setCopiedKind(null), 1500);
  }

  function handleCloseMobileReader() {
    setMobileReader(false);
    const targetTop = savedListScrollRef.current;
    requestAnimationFrame(() => {
      if (listScrollRef.current) {
        listScrollRef.current.scrollTop = targetTop;
      }
    });
  }

  const sidebarContent = (
    <div className="h-full w-[220px] bg-[#FFFDFB] border-r border-[#EFE5DD] flex flex-col select-none">
      <div className="p-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <EtherealMLogo size={34} variant="rose" />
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
          aria-label="Đóng"
          className="lg:hidden p-1 text-[#8A7E77]"
        >
          <X size={16} />
        </button>
      </div>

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
            <span className="inline-flex items-center gap-2">
              <BookOpenText size={16} />
              Tất cả
            </span>
            <span className="text-xs opacity-70">{prompts.length}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onToggleOnlyRecommended();
              setMobileMenu(false);
            }}
            className={`w-full px-3 py-2 rounded-xl flex items-center justify-between text-[13px] transition cursor-pointer ${
              onlyRecommended
                ? 'bg-[#DCFCE7] text-[#166534] font-semibold'
                : 'text-[#5C514B] hover:bg-[#F7EFEA]'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <SealCheck size={16} weight={onlyRecommended ? 'fill' : 'regular'} className="text-[#16A34A]" />
              Khuyên dùng
            </span>
            <span className="text-xs opacity-70">{recommendedCount}</span>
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
            <span className="inline-flex items-center gap-2">
              <Star size={16} weight={onlyPinned ? 'fill' : 'regular'} className="text-[#F59E0B]" />
              Yêu thích
            </span>
            <span className="text-xs opacity-70">{pinnedCount}</span>
          </button>
        </div>

        <div>
          <div className="px-3 mb-1.5 text-[11px] font-semibold text-[#9B8E86]">
            Gom theo việc
          </div>
          <div className="space-y-1">
            {taskGroupStats.map((g) => {
              const active = selectedTaskGroup === g.name;
              return (
                <button
                  key={g.name}
                  type="button"
                  onClick={() => {
                    onSelectTaskGroup(active ? null : g.name);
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
                    <span className="truncate">{g.name}</span>
                  </span>
                  <span className="text-[11px] opacity-65">{g.count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="p-3 border-t border-[#F2E9E1]">
        <button
          type="button"
          onClick={() => {
            setMobileMenu(false);
            onOpenManagement();
          }}
          className="w-full py-2.5 px-3 rounded-xl bg-[#F7EFEA] hover:bg-[#EFE3DC] text-[#5C514B] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <ShieldCheck size={15} className="text-[#E11D48]" />
          <span>Quản lý kho</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col bg-[#FBF7F4] text-[#2B2523] overflow-hidden">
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
          <StyleSwitcher value={uiStyle} onChange={onChangeStyle} />
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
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
          <button
            type="button"
            onClick={onOpenManagement}
            className="px-3 py-1.5 rounded-full bg-[#F7EFEA] hover:bg-[#EFE3DC] text-[#5C514B] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ShieldCheck size={14} className="text-[#E11D48]" />
            <span>Quản lý</span>
          </button>
        </div>
      </header>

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
                placeholder="Tìm kiếm prompt (ECG, điện tim, AVCN...)"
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
                  { id: 'pinned_first', label: 'Khuyên dùng & Ghim' },
                  { id: 'updated_desc', label: 'Mới nhất' },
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

          <div ref={listScrollRef} className="flex-1 overflow-y-auto px-3.5 pb-4 space-y-2.5">
            {filteredPrompts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#EFE5DD] p-6 text-center flex flex-col items-center space-y-2.5 mt-4">
                <MedicalPotionDoodle size={76} />
                <p className="text-xs font-semibold text-[#2B2523]">
                  {prompts.length === 0 ? 'Chưa có prompt nào' : 'Không tìm thấy prompt phù hợp'}
                </p>
                <p className="text-[11px] text-[#8A7E77] leading-relaxed">
                  {prompts.length === 0
                    ? 'Mở Khu quản lý để thêm prompt mới hoặc đồng bộ Google Sheet.'
                    : 'Thử đổi từ khóa hoặc xóa bộ lọc đang chọn.'}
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
                const meta = getPromptMeta(p);
                return (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -1 }}
                    transition={{ duration: 0.18, delay: Math.min(idx * 0.02, 0.14) }}
                    onClick={() => {
                      savedListScrollRef.current = listScrollRef.current?.scrollTop ?? 0;
                      onSelectPrompt(p);
                      setMobileReader(true);
                    }}
                    className={`p-3.5 rounded-2xl border transition cursor-pointer ${
                      active
                        ? 'bg-white border-[#F43F5E] shadow-[0_4px_14px_rgba(244,63,94,0.1)]'
                        : 'bg-white border-[#EFE5DD] hover:border-[#DECFC4] shadow-[0_1px_3px_rgba(43,37,35,0.03)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {meta.status === 'recommended' && (
                          <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#DCFCE7] text-[#166534]">
                            Khuyên dùng
                          </span>
                        )}
                        {meta.status === 'legacy' && (
                          <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#FEF3C7] text-[#92400E]">
                            Bản cũ
                          </span>
                        )}
                        {meta.taskGroups.slice(0, 1).map((g) => (
                          <span
                            key={g}
                            className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#FFE4EA] text-[#BE123C]"
                          >
                            {g}
                          </span>
                        ))}
                      </div>
                      {pinnedSet.has(p.id) && (
                        <Heart size={14} weight="fill" className="text-[#F43F5E] shrink-0" />
                      )}
                    </div>

                    <h3 className="text-sm font-bold text-[#2B2523] mb-1 line-clamp-2">
                      {p.title || '(Chưa đặt tên)'}
                    </h3>
                    <p className="text-xs text-[#7A6F68] line-clamp-2 leading-relaxed">
                      {meta.purpose}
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
            {!selectedPrompt || !selectedMeta ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="h-full bg-white rounded-3xl border border-[#EFE5DD] p-8 flex flex-col items-center justify-center text-center shadow-[0_4px_20px_rgba(43,37,35,0.04)]"
              >
                <MedicalClipboardDoodle size={104} />
                <h2 className="mt-3 text-xl font-bold text-[#2B2523]">
                  {prompts.length === 0
                    ? 'Sổ tay Prompt Y Khoa sẵn sàng'
                    : 'Không có prompt khớp bộ lọc'}
                </h2>
                <p className="mt-1.5 text-xs text-[#8A7E77] max-w-sm leading-relaxed">
                  {prompts.length === 0
                    ? 'Mở Khu quản lý để thêm prompt mới hoặc đồng bộ từ Google Sheet.'
                    : 'Hiện có bộ lọc hoặc từ khóa đang không khớp với prompt nào.'}
                </p>
                <button
                  type="button"
                  onClick={prompts.length === 0 ? onOpenManagement : onSelectAll}
                  className="mt-5 px-5 py-2.5 rounded-xl bg-[#F43F5E] hover:bg-[#E11D48] text-white text-xs font-semibold cursor-pointer"
                >
                  {prompts.length === 0 ? 'Mở Khu quản lý' : 'Xem tất cả Prompt'}
                </button>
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
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCloseMobileReader}
                      className="md:hidden text-xs font-semibold text-[#6E625B] px-2.5 py-1 rounded-lg bg-[#F7EFEA]"
                    >
                      ← Danh sách
                    </button>
                    <span className="text-[11px] font-mono text-[#9B8E86] hidden md:inline">
                      {selectedPrompt.id}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap justify-end">
                    <button
                      type="button"
                      onClick={() => onSharePrompt(selectedPrompt)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F7EFEA] hover:bg-[#EFE3DC] text-[#5C514B] text-xs font-semibold cursor-pointer"
                    >
                      <ShareNetwork size={13} />
                      <span>Chia sẻ</span>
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
                        size={15}
                        weight={pinnedSet.has(selectedPrompt.id) ? 'fill' : 'regular'}
                      />
                    </button>
                  </div>
                </div>

                {selectedMeta.status === 'legacy' && (
                  <div className="rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#92400E]">
                    <div className="flex items-center gap-2">
                      <WarningCircle size={16} weight="fill" className="shrink-0 text-[#D97706]" />
                      <span>Đây là phiên bản cũ — bạn nên ưu tiên bản Khuyên dùng mới hơn.</span>
                    </div>
                    {selectedMeta.replacedById && (
                      <button
                        type="button"
                        onClick={() => {
                          const replacement = prompts.find(
                            (p) => p.id === selectedMeta.replacedById
                          );
                          if (replacement) onSelectPrompt(replacement);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-white/90 hover:bg-white text-[#92400E] font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <span>Xem bản khuyên dùng</span>
                        <ArrowRight size={13} />
                      </button>
                    )}
                  </div>
                )}

                <div className="flex flex-col items-center text-center space-y-2">
                  <JournalNotebookDoodle />
                  <h1 className="text-xl sm:text-2xl font-bold text-[#2B2523] leading-snug">
                    {selectedPrompt.title}
                  </h1>
                  <p className="text-xs text-[#6E625B] max-w-xl">{selectedMeta.purpose}</p>
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {selectedMeta.taskGroups.map((g) => (
                      <span
                        key={g}
                        className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FFE4EA] text-[#BE123C]"
                      >
                        {g}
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

                <div className="rounded-2xl bg-[#FBF7F4] border border-[#EFE3DA] p-4 sm:p-6 space-y-4">
                  <QuickReplacePanel
                    targets={activeTargets}
                    values={replacements}
                    onChange={(target, nextValue) =>
                      setReplacements((prev) => ({ ...prev, [target]: nextValue }))
                    }
                    onReset={() => setReplacements({})}
                    variant="rose"
                  />

                  <div className="text-[14px] leading-[1.75] text-[#2B2523] whitespace-pre-wrap break-words select-text">
                    <PromptBodyRenderer
                      content={selectedPrompt.prompt_content}
                      targets={activeTargets}
                      values={replacements}
                    />
                  </div>
                </div>

                <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
                  {hasVariables && (
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          selectedPrompt.prompt_content,
                          'raw',
                          `${selectedPrompt.title} (Mẫu gốc)`
                        )
                      }
                      className={`py-3 px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 border cursor-pointer transition ${
                        copiedKind === 'raw'
                          ? 'bg-[#EFF6FF] border-[#93C5FD] text-[#1D4ED8]'
                          : 'bg-white border-[#E7DDD5] text-[#5C514B] hover:bg-[#FAF4EF]'
                      }`}
                    >
                      {copiedKind === 'raw' ? (
                        <Check size={15} weight="bold" />
                      ) : (
                        <CopySimple size={15} />
                      )}
                      <span>{copiedKind === 'raw' ? 'Đã chép mẫu gốc' : 'Sao chép mẫu gốc'}</span>
                    </button>
                  )}

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() =>
                      handleCopy(finalPromptText, 'filled', selectedPrompt.title)
                    }
                    className={`py-3 px-5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 text-white shadow-[0_3px_12px_rgba(244,63,94,0.28)] cursor-pointer ${
                      copiedKind === 'filled'
                        ? 'bg-[#2563EB]'
                        : 'bg-[#F43F5E] hover:bg-[#E11D48]'
                    }`}
                  >
                    {copiedKind === 'filled' ? (
                      <Check size={16} weight="bold" />
                    ) : (
                      <CopySimple size={16} />
                    )}
                    <span>
                      {copiedKind === 'filled'
                        ? 'Đã sao chép!'
                        : hasVariables
                          ? filledCount > 0
                            ? `Sao chép bản đã điền (${filledCount}/${activeTargets.length})`
                            : 'Sao chép bản đã điền'
                          : 'Sao chép Prompt'}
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
