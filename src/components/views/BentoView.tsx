import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  CopySimple,
  Heart,
  List,
  MagnifyingGlass,
  SealCheck,
  ShieldCheck,
  SlidersHorizontal,
  Sparkle,
  SquaresFour,
  X,
} from '@phosphor-icons/react';
import {
  BENTO_PALETTES,
  copyToClipboard,
  getPromptMeta,
  hasPromptVariables,
} from '../../utils/promptUtils';
import { BentoSticker, EtherealMLogo, MedicalClipboardDoodle } from '../MedicalStickers';
import { StyleSwitcher } from '../common/StyleSwitcher';
import type { WorkspaceViewProps } from './viewTypes';

export function BentoView(props: WorkspaceViewProps) {
  const {
    uiStyle,
    onChangeStyle,
    prompts,
    filteredPrompts,
    pinnedSet,
    pinnedCount,
    recommendedCount,
    onlyPinned,
    onlyRecommended,
    selectedTaskGroup,
    selectedTags,
    selectedOwner,
    searchQuery,
    taskGroupStats,
    detailModalOpen,
    onSelectAll,
    onToggleOnlyPinned,
    onToggleOnlyRecommended,
    onSelectTaskGroup,
    onSearchChange,
    onOpenDetailModal,
    onTogglePin,
    onCopied,
    onCopyBlocked,
    onOpenManagement,
  } = props;

  const [mobileMenu, setMobileMenu] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const mainScrollRef = useRef<HTMLElement>(null);
  const savedScrollTopRef = useRef(0);
  const wasDetailOpenRef = useRef(false);

  useEffect(() => {
    if (wasDetailOpenRef.current && !detailModalOpen) {
      const targetTop = savedScrollTopRef.current;
      requestAnimationFrame(() => {
        if (mainScrollRef.current) {
          mainScrollRef.current.scrollTop = targetTop;
        }
      });
    }
    wasDetailOpenRef.current = detailModalOpen;
  }, [detailModalOpen]);

  function openCardDetail(
    prompt: (typeof filteredPrompts)[number],
    options?: { focusVariables?: boolean }
  ) {
    savedScrollTopRef.current = mainScrollRef.current?.scrollTop ?? 0;
    onOpenDetailModal(prompt, options);
  }

  const isAll =
    !onlyPinned &&
    !onlyRecommended &&
    !selectedTaskGroup &&
    selectedTags.length === 0 &&
    !selectedOwner;

  async function quickCopy(e: React.MouseEvent, id: string, text: string, title: string) {
    e.stopPropagation();
    const ok = await copyToClipboard(text);
    if (!ok) {
      onCopyBlocked(text, title || id);
      return;
    }
    setCopiedId(id);
    onCopied(title || id);
    setTimeout(() => setCopiedId(null), 1400);
  }

  const sidebarContent = (
    <div className="h-full w-[228px] bg-white border-r border-[#EFEAE4] flex flex-col select-none">
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <EtherealMLogo size={34} variant="rose" />
          <div>
            <div className="text-sm font-bold text-[#2B2523]">Kho Prompt</div>
            <div className="text-[11px] text-[#8A7E77]">Thư viện Y khoa</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenu(false)}
          aria-label="Đóng menu"
          className="lg:hidden p-1 text-[#8A7E77]"
        >
          <X size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              onSelectAll();
              setMobileMenu(false);
            }}
            className={`w-full px-3 py-2 rounded-xl flex items-center justify-between text-[13px] transition cursor-pointer ${
              isAll
                ? 'bg-[#FBF3E8] text-[#2B2523] font-semibold'
                : 'text-[#6E625B] hover:bg-[#FAF6F1]'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <SquaresFour size={16} />
              Tất cả
            </span>
            <span className="text-xs opacity-65">{prompts.length}</span>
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
                : 'text-[#6E625B] hover:bg-[#FAF6F1]'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <SealCheck
                size={16}
                weight={onlyRecommended ? 'fill' : 'regular'}
                className="text-[#16A34A]"
              />
              Khuyên dùng
            </span>
            <span className="text-xs opacity-65">{recommendedCount}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onToggleOnlyPinned();
              setMobileMenu(false);
            }}
            className={`w-full px-3 py-2 rounded-xl flex items-center justify-between text-[13px] transition cursor-pointer ${
              onlyPinned
                ? 'bg-[#FFE4EA] text-[#BE123C] font-semibold'
                : 'text-[#6E625B] hover:bg-[#FAF6F1]'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <Heart size={16} weight={onlyPinned ? 'fill' : 'regular'} className="text-[#F43F5E]" />
              Yêu thích
            </span>
            <span className="text-xs opacity-65">{pinnedCount}</span>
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
                  className={`w-full px-3 py-2 rounded-xl flex items-center justify-between text-[13px] transition cursor-pointer ${
                    active
                      ? 'bg-[#EDE9FE] text-[#5B21B6] font-semibold'
                      : 'text-[#6E625B] hover:bg-[#FAF6F1]'
                  }`}
                >
                  <span className="truncate">{g.name}</span>
                  <span className="text-[11px] opacity-65">{g.count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="p-3 border-t border-[#F2ECE6]">
        <button
          type="button"
          onClick={() => {
            setMobileMenu(false);
            onOpenManagement();
          }}
          className="w-full py-2.5 px-3 rounded-xl bg-[#FAF6F1] hover:bg-[#F2ECE6] text-xs font-semibold text-[#5C514B] inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <ShieldCheck size={15} className="text-[#E11D48]" />
          <span>Quản lý kho</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-full w-full max-w-full flex flex-col bg-[#FAF8F5] text-[#2B2523] overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 w-full px-2.5 sm:px-6 bg-white border-b border-[#EFEAE4] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenu(true)}
            aria-label="Menu"
            className="lg:hidden p-1.5 rounded-lg text-[#6E625B] hover:bg-[#FAF6F1] shrink-0"
          >
            <List size={18} />
          </button>
          <span className="lg:hidden shrink-0">
            <EtherealMLogo size={28} variant="rose" />
          </span>
          <StyleSwitcher value={uiStyle} onChange={onChangeStyle} />
        </div>

        <div className="relative flex-1 max-w-md hidden sm:block">
          <MagnifyingGlass
            size={15}
            className="text-[#9B8E86] absolute left-3.5 top-1/2 -translate-y-1/2"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm prompt (vd: ECG, điện tim, AVCN, quiz...)"
            className="w-full h-9.5 pl-9.5 pr-8 text-xs rounded-full bg-[#FAF6F1] border border-[#ECE4DC] focus:bg-white focus:outline-none focus:border-[#F43F5E] transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Xóa từ khóa"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9B8E86]"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenManagement}
          aria-label="Quản lý"
          title="Quản lý kho"
          className="h-8.5 sm:h-9 px-2.5 sm:px-3.5 rounded-full bg-[#FAF6F1] hover:bg-[#F2ECE6] border border-[#ECE4DC] text-[#5C514B] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <ShieldCheck size={15} className="text-[#E11D48]" />
          <span className="hidden sm:inline">Quản lý</span>
        </button>
      </header>

      <div className="flex-1 min-h-0 min-w-0 w-full flex">
        <aside className="hidden lg:block h-full shrink-0">{sidebarContent}</aside>
        {mobileMenu && (
          <div className="fixed inset-0 z-40 lg:hidden flex">
            <div className="fixed inset-0 bg-black/25" onClick={() => setMobileMenu(false)} />
            <div className="relative z-10 h-full">{sidebarContent}</div>
          </div>
        )}

        {/* Bento Gallery */}
        <main ref={mainScrollRef} className="flex-1 min-w-0 w-full overflow-y-auto overflow-x-hidden p-3.5 sm:p-6">
          <div className="w-full max-w-7xl mx-auto min-w-0 space-y-3.5 sm:space-y-4">
            {/* Mobile search at top */}
            <div className="sm:hidden relative">
              <MagnifyingGlass
                size={15}
                className="text-[#9B8E86] absolute left-3.5 top-1/2 -translate-y-1/2"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Tìm prompt (ECG, điện tim, AVCN...)"
                className="w-full h-10 pl-9.5 pr-9 text-xs rounded-full bg-white border border-[#ECE4DC] focus:outline-none focus:border-[#F43F5E]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Xóa từ khóa"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9B8E86]"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Quick task-group pills (1-tap on mobile & desktop) */}
            <div className="w-full max-w-full flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              <button
                type="button"
                onClick={onSelectAll}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                  isAll
                    ? 'bg-[#2B2523] border-[#2B2523] text-white'
                    : 'bg-white border-[#EAE0D8] text-[#5C514B] hover:bg-[#FAF6F1]'
                }`}
              >
                Tất cả ({prompts.length})
              </button>

              <button
                type="button"
                onClick={onToggleOnlyRecommended}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1 transition cursor-pointer ${
                  onlyRecommended
                    ? 'bg-[#166534] border-[#166534] text-white'
                    : 'bg-white border-[#EAE0D8] text-[#166534] hover:bg-[#DCFCE7]/50'
                }`}
              >
                <SealCheck size={13} weight="fill" />
                <span>Khuyên dùng</span>
              </button>

              {taskGroupStats.map((g) => {
                const active = selectedTaskGroup === g.name;
                return (
                  <button
                    key={g.name}
                    type="button"
                    onClick={() => onSelectTaskGroup(active ? null : g.name)}
                    className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                      active
                        ? 'bg-[#F43F5E] border-[#F43F5E] text-white'
                        : 'bg-white border-[#EAE0D8] text-[#5C514B] hover:bg-[#FAF6F1]'
                    }`}
                  >
                    {g.name}
                  </button>
                );
              })}
            </div>

            {filteredPrompts.length === 0 ? (
              <div className="max-w-lg mx-auto mt-8 bg-[#FFF5D6] border border-[#F5DF9D] rounded-3xl p-8 text-center space-y-4">
                <div className="flex justify-center">
                  <MedicalClipboardDoodle size={96} />
                </div>
                <h2 className="text-lg font-bold text-[#573B0B]">
                  {prompts.length === 0
                    ? 'Kho Prompt Y Khoa đang sẵn sàng!'
                    : 'Không tìm thấy prompt phù hợp'}
                </h2>
                <p className="text-xs text-[#785923] leading-relaxed">
                  {prompts.length === 0
                    ? 'Vào Khu quản lý để thêm prompt mới hoặc đồng bộ từ Google Sheet.'
                    : 'Thử đổi từ khóa hoặc bấm Xem tất cả để đặt lại bộ lọc.'}
                </p>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={prompts.length === 0 ? onOpenManagement : onSelectAll}
                  className="px-5 py-2.5 rounded-full bg-[#F43F5E] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-[0_3px_10px_rgba(244,63,94,0.28)] cursor-pointer"
                >
                  <Sparkle size={15} weight="duotone" />
                  <span>{prompts.length === 0 ? 'Mở Khu quản lý' : 'Xem tất cả'}</span>
                </motion.button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-5">
                {filteredPrompts.map((item, idx) => {
                  const palette = BENTO_PALETTES[idx % BENTO_PALETTES.length];
                  const meta = getPromptMeta(item);
                  const hasVariables = hasPromptVariables(item);
                  const pinned = pinnedSet.has(item.id);

                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ y: -3, rotate: idx % 2 === 0 ? 0.25 : -0.25 }}
                      transition={{ duration: 0.2, delay: Math.min(idx * 0.02, 0.16) }}
                      onClick={() => openCardDetail(item)}
                      className={`min-w-0 w-full rounded-[24px] border p-4 sm:p-5 flex flex-col justify-between gap-3 cursor-pointer shadow-[0_3px_14px_rgba(43,37,35,0.045)] ${palette.bg} ${palette.border}`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onTogglePin(item.id);
                              }}
                              aria-label="Yêu thích"
                              className="p-1.5 rounded-full bg-white/80 hover:bg-white shadow-2xs transition cursor-pointer"
                            >
                              <Heart
                                size={14}
                                weight={pinned ? 'fill' : 'regular'}
                                className={pinned ? 'text-[#F43F5E]' : 'text-[#7A6F68]'}
                              />
                            </button>

                            {meta.status === 'recommended' && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/85 text-[#166534] text-[10.5px] font-semibold">
                                <SealCheck size={11} weight="fill" />
                                Khuyên dùng
                              </span>
                            )}
                            {meta.status === 'legacy' && (
                              <span className="px-2 py-0.5 rounded-full bg-white/85 text-[#92400E] text-[10.5px] font-semibold">
                                Bản cũ
                              </span>
                            )}
                          </div>

                          <BentoSticker index={idx} compact />
                        </div>

                        <h3 className="text-[15.5px] sm:text-base font-bold text-[#2B2523] leading-snug mb-1.5 line-clamp-2">
                          {item.title || '(Chưa đặt tên)'}
                        </h3>

                        <p className="text-[12.5px] text-[#5C514B] line-clamp-2 leading-relaxed">
                          {meta.purpose}
                        </p>
                      </div>

                      {hasVariables ? (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            openCardDetail(item, { focusVariables: true });
                          }}
                          className={`w-full min-h-[44px] py-2.5 px-4 rounded-full border text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer ${palette.button}`}
                        >
                          <SlidersHorizontal size={15} weight="bold" />
                          <span>Điền & sao chép</span>
                        </motion.button>
                      ) : (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={(e) =>
                            quickCopy(e, item.id, item.prompt_content, item.title)
                          }
                          className={`w-full min-h-[44px] py-2.5 px-4 rounded-full border text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer ${palette.button}`}
                        >
                          {copiedId === item.id ? (
                            <Check size={15} weight="bold" />
                          ) : (
                            <CopySimple size={15} />
                          )}
                          <span>{copiedId === item.id ? 'Đã sao chép!' : 'Sao chép'}</span>
                        </motion.button>
                      )}
                    </motion.div>
                  );
                })}

                {/* 2x2 Summary Bento Cluster (no duplicate Create button) */}
                <div className="grid grid-cols-2 gap-3 min-h-[196px]">
                  <div className="rounded-[24px] bg-[#FFF5D6] border border-[#F5DF9D] p-4 flex flex-col justify-center items-center text-center shadow-[0_3px_10px_rgba(43,37,35,0.03)]">
                    <div className="text-2xl font-bold text-[#573B0B] tabular-nums">
                      {prompts.length}
                    </div>
                    <div className="text-xs font-semibold text-[#854D0E] mt-0.5">Prompts</div>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleOnlyRecommended}
                    className="rounded-[24px] bg-[#DCFCE7]/70 border border-[#BBF7D0] hover:bg-[#DCFCE7] p-4 flex flex-col justify-center items-center text-center shadow-[0_3px_10px_rgba(43,37,35,0.03)] transition cursor-pointer"
                  >
                    <SealCheck size={22} weight="fill" className="text-[#16A34A] mb-1" />
                    <div className="text-xs font-semibold text-[#166534]">
                      {recommendedCount} Khuyên dùng
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={onToggleOnlyPinned}
                    className="rounded-[24px] bg-[#FFE7EC] border border-[#FBC5D0] hover:bg-[#FFD9E1] p-4 flex flex-col justify-center items-center text-center shadow-[0_3px_10px_rgba(43,37,35,0.03)] transition cursor-pointer"
                  >
                    <Heart size={22} weight="fill" className="text-[#E11D48] mb-1" />
                    <div className="text-xs font-semibold text-[#881337]">
                      {pinnedCount} Yêu thích
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenManagement}
                    className="rounded-[24px] bg-[#F2EBFF] border border-[#DCCCF8] hover:bg-[#E9DCFF] p-4 flex flex-col justify-center items-center text-center shadow-[0_3px_10px_rgba(43,37,35,0.03)] transition cursor-pointer"
                  >
                    <ShieldCheck size={22} weight="duotone" className="text-[#6D28D9] mb-1" />
                    <div className="text-xs font-semibold text-[#4C1D95]">Quản lý</div>
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
