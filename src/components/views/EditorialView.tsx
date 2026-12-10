import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  BookmarkSimple,
  Check,
  CopySimple,
  List,
  MagnifyingGlass,
  ShareNetwork,
  ShieldCheck,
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
import { EditorialHeartLineArt, EtherealMLogo } from '../MedicalStickers';
import { PromptBodyRenderer, QuickReplacePanel } from '../common/QuickReplacePanel';
import { StyleSwitcher } from '../common/StyleSwitcher';
import type { WorkspaceViewProps } from './viewTypes';

export function EditorialView(props: WorkspaceViewProps) {
  const {
    uiStyle,
    onChangeStyle,
    config,
    prompts,
    filteredPrompts,
    selectedPrompt,
    pinnedSet,
    pinnedCount,
    onlyPinned,
    onlyRecommended,
    selectedTaskGroup,
    searchQuery,
    taskGroupStats,
    onSelectAll,
    onToggleOnlyPinned,
    onToggleOnlyRecommended,
    onSelectTaskGroup,
    onSearchChange,
    onSelectPrompt,
    onSharePrompt,
    onTogglePin,
    onCopied,
    onCopyBlocked,
    onOpenManagement,
  } = props;

  const [mobileMenu, setMobileMenu] = useState(false);
  const [mobileReader, setMobileReader] = useState(false);
  const [prevPromptId, setPrevPromptId] = useState<string | null>(selectedPrompt?.id ?? null);
  const [replacements, setReplacements] = useState<Record<string, string>>({});
  const [copiedKind, setCopiedKind] = useState<'filled' | 'raw' | null>(null);

  const currentPromptId = selectedPrompt?.id ?? null;
  if (currentPromptId !== prevPromptId) {
    setPrevPromptId(currentPromptId);
    setReplacements({});
    setCopiedKind(null);
  }

  const isAll = !onlyPinned && !onlyRecommended && !selectedTaskGroup;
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

  const indexSidebar = (
    <div className="h-full w-[236px] bg-[#FAF7F2] border-r border-[#EAE1D5] flex flex-col select-none">
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
        <div>
          <div className="px-2 mb-2 text-[10.5px] font-bold tracking-[0.08em] uppercase text-[#9A8F82]">
            Gom theo việc
          </div>
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => {
                onSelectAll();
                setMobileMenu(false);
              }}
              className={`w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between text-[13px] transition cursor-pointer ${
                isAll
                  ? 'bg-[#F3EBE1] text-[#C2410C] font-semibold'
                  : 'text-[#524940] hover:bg-[#F3EBE1]/60'
              }`}
            >
              <span>Tất cả Prompt</span>
              <span className="text-xs opacity-60">{prompts.length}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onToggleOnlyRecommended();
                setMobileMenu(false);
              }}
              className={`w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between text-[13px] transition cursor-pointer ${
                onlyRecommended
                  ? 'bg-[#DCFCE7] text-[#166534] font-semibold'
                  : 'text-[#524940] hover:bg-[#F3EBE1]/60'
              }`}
            >
              <span>Khuyên dùng</span>
            </button>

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
                  className={`w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between text-[13px] transition cursor-pointer ${
                    active
                      ? 'bg-[#F3EBE1] text-[#C2410C] font-semibold'
                      : 'text-[#524940] hover:bg-[#F3EBE1]/60'
                  }`}
                >
                  <span className="truncate">{g.name}</span>
                  <span className="text-xs opacity-60">{g.count}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="px-2 mb-2 text-[10.5px] font-bold tracking-[0.08em] uppercase text-[#9A8F82]">
            Danh sách bài ({filteredPrompts.length})
          </div>
          <div className="space-y-1">
            {filteredPrompts.map((p) => {
              const active = selectedPrompt?.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onSelectPrompt(p);
                    setMobileMenu(false);
                    setMobileReader(true);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[12.5px] transition cursor-pointer flex items-center gap-2 ${
                    active
                      ? 'bg-white border border-[#E5DACB] text-[#1E293B] font-semibold shadow-2xs'
                      : 'text-[#62584E] hover:bg-[#F3EBE1]/60'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C2410C] shrink-0 opacity-60" />
                  <span className="truncate">{p.title || '(Chưa đặt tên)'}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-[#EAE1D5] flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-semibold text-[#2B2523] truncate">
            {config.ownerName || 'Kho Y khoa'}
          </div>
          <div className="text-[11px] text-[#8D8175]">
            {config.mode === 'gas' ? 'Đã nối Google Sheet' : 'Lưu cục bộ'}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setMobileMenu(false);
            onOpenManagement();
          }}
          title="Quản lý kho"
          className="p-2 rounded-lg text-[#62584E] hover:bg-[#EDE4D8] cursor-pointer"
        >
          <ShieldCheck size={16} className="text-[#C2410C]" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col bg-[#FDFBF7] text-[#1E293B] overflow-hidden">
      <header className="h-14 px-2.5 sm:px-6 bg-[#FDFBF7] border-b border-[#EAE1D5] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenu(true)}
            aria-label="Mục lục"
            className="lg:hidden p-1.5 rounded-lg text-[#62584E] hover:bg-[#F3EBE1] shrink-0"
          >
            <List size={18} />
          </button>
          <div className="flex items-center gap-2 shrink-0">
            <EtherealMLogo size={30} variant="editorial" />
            <span className="font-editorial text-lg font-semibold text-[#1E293B] hidden xl:inline">
              Kho Prompt Y Khoa
            </span>
          </div>
          <StyleSwitcher value={uiStyle} onChange={onChangeStyle} />
        </div>

        <div className="relative flex-1 max-w-sm hidden md:block">
          <MagnifyingGlass
            size={14}
            className="text-[#9A8F82] absolute left-3 top-1/2 -translate-y-1/2"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm kiếm (ECG, điện tim, AVCN...)"
            className="w-full h-9 pl-8.5 pr-7 text-xs rounded-lg bg-white border border-[#E5DACB] focus:outline-none focus:border-[#C2410C]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9A8F82]"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleOnlyPinned}
            aria-label="Đã lưu"
            className={`px-2 sm:px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1 transition cursor-pointer ${
              onlyPinned
                ? 'bg-[#C2410C] border-[#C2410C] text-white'
                : 'bg-white border-[#E5DACB] text-[#524940] hover:bg-[#FAF7F2]'
            }`}
          >
            <BookmarkSimple size={14} weight={onlyPinned ? 'fill' : 'regular'} />
            <span className="hidden sm:inline">Đã lưu</span>
            <span>({pinnedCount})</span>
          </button>

          <button
            type="button"
            onClick={onOpenManagement}
            className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-white border border-[#E5DACB] hover:bg-[#FAF7F2] text-[#524940] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ShieldCheck size={14} className="text-[#C2410C]" />
            <span>Quản lý</span>
          </button>
        </div>
      </header>

      <div className="flex-1 min-h-0 flex">
        <aside className="hidden lg:block h-full shrink-0">{indexSidebar}</aside>
        {mobileMenu && (
          <div className="fixed inset-0 z-40 lg:hidden flex">
            <div className="fixed inset-0 bg-black/25" onClick={() => setMobileMenu(false)} />
            <div className="relative z-10 h-full">{indexSidebar}</div>
          </div>
        )}

        <main className="flex-1 min-w-0 overflow-y-auto p-3.5 sm:p-6 lg:px-8">
          <div className="lg:hidden w-full max-w-[1240px] mx-auto mb-4 space-y-2.5">
            <div className="relative">
              <MagnifyingGlass
                size={14}
                className="text-[#9A8F82] absolute left-3 top-1/2 -translate-y-1/2"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Tìm kiếm (ECG, điện tim, AVCN...)"
                className="w-full h-9 pl-8.5 pr-7 text-xs rounded-lg bg-white border border-[#E5DACB] focus:outline-none focus:border-[#C2410C]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9A8F82]"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {mobileReader && selectedPrompt && (
              <button
                type="button"
                onClick={() => setMobileReader(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F3EBE1] text-[#62584E] text-xs font-semibold cursor-pointer"
              >
                ← Danh sách bài ({filteredPrompts.length})
              </button>
            )}

            {!mobileReader && filteredPrompts.length > 0 && (
              <div className="space-y-2">
                {filteredPrompts.map((p) => {
                  const active = selectedPrompt?.id === p.id;
                  const meta = getPromptMeta(p);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        onSelectPrompt(p);
                        setMobileReader(true);
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border transition cursor-pointer ${
                        active ? 'bg-white border-[#C2410C] shadow-xs' : 'bg-white border-[#EAE1D5]'
                      }`}
                    >
                      <div className="text-[10px] font-bold tracking-[0.06em] uppercase text-[#C2410C] mb-1">
                        {meta.taskGroups.join(' · ')}
                        {meta.status === 'recommended' ? ' · Khuyên dùng' : ''}
                        {meta.status === 'legacy' ? ' · Bản cũ' : ''}
                      </div>
                      <div className="font-editorial text-base font-semibold text-[#1E293B] line-clamp-2">
                        {p.title || '(Chưa đặt tên)'}
                      </div>
                      <div className="text-xs text-[#62584E] line-clamp-2 mt-1">
                        {meta.purpose}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <AnimatePresence mode="wait">
            {!selectedPrompt || !selectedMeta ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-[1240px] mx-auto bg-white rounded-2xl border border-[#EAE1D5] p-8 sm:p-10 relative overflow-hidden"
              >
                <div className="absolute right-3 top-3 sm:right-6 sm:top-5 opacity-45 sm:opacity-100">
                  <EditorialHeartLineArt />
                </div>
                <div className="relative z-10 max-w-lg">
                  <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-[#C2410C] mb-2">
                    Tạp chí Prompt Y Học
                  </div>
                  <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1E293B] mb-3">
                    {prompts.length === 0
                      ? 'Lưu trữ & hệ thống hóa các mẫu prompt lâm sàng'
                      : 'Không tìm thấy prompt khớp bộ lọc'}
                  </h1>
                  <p className="text-sm text-[#62584E] leading-relaxed mb-6">
                    {prompts.length === 0
                      ? 'Mở Khu quản lý để thêm prompt mới hoặc đồng bộ từ Google Sheet.'
                      : 'Thử đổi từ khóa hoặc xóa bộ lọc đang chọn để xem toàn bộ prompt.'}
                  </p>
                  <button
                    type="button"
                    onClick={prompts.length === 0 ? onOpenManagement : onSelectAll}
                    className="px-5 py-2.5 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    {prompts.length === 0 ? 'Mở Khu quản lý' : 'Xem tất cả Prompt'}
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.article
                key={selectedPrompt.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className={`w-full max-w-[1240px] mx-auto bg-white rounded-2xl border border-[#EAE1D5] p-5 sm:p-8 lg:p-10 relative overflow-hidden shadow-[0_2px_16px_rgba(30,41,59,0.03)] ${
                  !mobileReader && filteredPrompts.length > 0 ? 'hidden lg:block' : ''
                }`}
              >
                <div className="absolute right-2 top-2 sm:right-6 sm:top-4 opacity-40 sm:opacity-95">
                  <EditorialHeartLineArt />
                </div>

                <div className="relative z-10 pr-24 sm:pr-44 space-y-2 pb-6 border-b border-[#EFE7DC]">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold tracking-[0.08em] uppercase text-[#C2410C]">
                    <span>{selectedMeta.taskGroups.join(' · ')}</span>
                    {selectedMeta.status === 'recommended' && (
                      <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#166534] normal-case tracking-normal">
                        Khuyên dùng
                      </span>
                    )}
                    {selectedMeta.status === 'legacy' && (
                      <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] normal-case tracking-normal">
                        Bản cũ
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[#8D8175]">
                    {selectedPrompt.id}
                    {selectedPrompt.owner && ` · ${selectedPrompt.owner}`}
                    {selectedPrompt.updated_at &&
                      ` · Cập nhật ${formatDisplayDate(selectedPrompt.updated_at)}`}
                  </div>
                  <h1 className="font-editorial text-xl sm:text-[30px] font-semibold text-[#1E293B] leading-tight pt-1">
                    {selectedPrompt.title}
                  </h1>
                  <p className="text-xs text-[#62584E]">{selectedMeta.purpose}</p>
                </div>

                {selectedMeta.status === 'legacy' && (
                  <div className="mt-5 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#92400E]">
                    <div className="flex items-center gap-2">
                      <WarningCircle size={16} weight="fill" className="shrink-0 text-[#D97706]" />
                      <span>Đây là bản cũ — có bản Khuyên dùng mới gọn hơn.</span>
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
                        className="px-3 py-1 rounded-lg bg-white text-[#92400E] font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <span>Xem bản khuyên dùng</span>
                        <ArrowRight size={13} />
                      </button>
                    )}
                  </div>
                )}

                <div className="py-6 space-y-4">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[11px] font-bold tracking-[0.08em] uppercase text-[#C2410C]">
                      Mẫu Prompt (Prompt Template)
                    </span>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => onSharePrompt(selectedPrompt)}
                        className="px-2.5 py-1 rounded-md bg-[#F3EBE1] text-[#62584E] hover:text-[#1E293B] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ShareNetwork size={13} />
                        <span>Chia sẻ</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onTogglePin(selectedPrompt.id)}
                        className="text-xs text-[#62584E] hover:text-[#C2410C] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <BookmarkSimple
                          size={14}
                          weight={pinnedSet.has(selectedPrompt.id) ? 'fill' : 'regular'}
                        />
                        {pinnedSet.has(selectedPrompt.id) ? 'Đã lưu' : 'Lưu'}
                      </button>
                    </div>
                  </div>

                  <QuickReplacePanel
                    targets={activeTargets}
                    values={replacements}
                    onChange={(target, nextValue) =>
                      setReplacements((prev) => ({ ...prev, [target]: nextValue }))
                    }
                    onReset={() => setReplacements({})}
                    variant="editorial"
                  />

                  <div className="text-[15px] leading-[1.8] text-[#292524] whitespace-pre-wrap break-words select-text">
                    <PromptBodyRenderer
                      content={selectedPrompt.prompt_content}
                      targets={activeTargets}
                      values={replacements}
                    />
                  </div>
                </div>

                <div className="pt-5 border-t border-[#EFE7DC] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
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
                      className={`h-10 px-4 rounded-lg text-xs font-semibold border inline-flex items-center justify-center gap-2 cursor-pointer ${
                        copiedKind === 'raw'
                          ? 'bg-[#EFF6FF] border-[#93C5FD] text-[#1D4ED8]'
                          : 'bg-white border-[#E5DACB] text-[#524940] hover:bg-[#FAF7F2]'
                      }`}
                    >
                      {copiedKind === 'raw' ? (
                        <Check size={14} weight="bold" />
                      ) : (
                        <CopySimple size={14} />
                      )}
                      <span>{copiedKind === 'raw' ? 'Đã chép mẫu gốc' : 'Sao chép mẫu gốc'}</span>
                    </button>
                  )}

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() =>
                      handleCopy(finalPromptText, 'filled', selectedPrompt.title)
                    }
                    className={`h-10 px-6 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-2 text-white shrink-0 cursor-pointer ${
                      copiedKind === 'filled'
                        ? 'bg-[#2563EB]'
                        : 'bg-[#C2410C] hover:bg-[#9A3412]'
                    }`}
                  >
                    {copiedKind === 'filled' ? (
                      <Check size={15} weight="bold" />
                    ) : (
                      <CopySimple size={15} />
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
              </motion.article>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
