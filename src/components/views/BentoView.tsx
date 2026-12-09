import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowsClockwise,
  Check,
  CopySimple,
  GearSix,
  Hash,
  Heart,
  List,
  MagnifyingGlass,
  Plus,
  Sparkle,
  SquaresFour,
  User,
  X,
} from '@phosphor-icons/react';
import {
  BENTO_PALETTES,
  copyToClipboard,
  parseChangeTargets,
  parseTags,
} from '../../utils/promptUtils';
import { BentoSticker, EtherealMLogo, MedicalClipboardDoodle } from '../MedicalStickers';
import { StyleSwitcher } from '../common/StyleSwitcher';
import type { WorkspaceViewProps } from './viewTypes';

export function BentoView(props: WorkspaceViewProps) {
  const {
    uiStyle,
    onChangeStyle,
    config,
    syncing,
    prompts,
    filteredPrompts,
    pinnedSet,
    pinnedCount,
    onlyPinned,
    selectedTags,
    selectedOwner,
    searchQuery,
    tagStats,
    ownerStats,
    onSelectAll,
    onToggleOnlyPinned,
    onToggleTag,
    onSelectOwner,
    onSearchChange,
    onOpenDetailModal,
    onOpenCreate,
    onTogglePin,
    onCopied,
    onSync,
    onOpenSettings,
  } = props;

  const [mobileMenu, setMobileMenu] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const isAll = !onlyPinned && selectedTags.length === 0 && !selectedOwner;

  async function quickCopy(e: React.MouseEvent, id: string, text: string, title: string) {
    e.stopPropagation();
    const ok = await copyToClipboard(text);
    if (!ok) return;
    setCopiedId(id);
    onCopied(title || id);
    setTimeout(() => setCopiedId(null), 1400);
  }

  const sidebarContent = (
    <div className="h-full w-[224px] bg-white border-r border-[#EFEAE4] flex flex-col select-none">
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <EtherealMLogo size={36} variant="rose" />
          <div>
            <div className="text-sm font-bold text-[#2B2523]">Kho Prompt</div>
            <div className="text-[11px] text-[#8A7E77]">Thư viện Y khoa</div>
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

        {tagStats.length > 0 && (
          <div>
            <div className="px-3 mb-1.5 text-[11px] font-semibold text-[#9B8E86]">Tags</div>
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
                        ? 'bg-[#EDE9FE] text-[#5B21B6] font-semibold'
                        : 'text-[#6E625B] hover:bg-[#FAF6F1]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <Hash size={13} />
                      <span className="truncate">{t.name}</span>
                    </span>
                    <span className="text-[11px] opacity-65">{t.count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {ownerStats.length > 0 && (
          <div>
            <div className="px-3 mb-1.5 text-[11px] font-semibold text-[#9B8E86]">Thành viên</div>
            <div className="space-y-1">
              {ownerStats.map((o) => (
                <button
                  key={o.name}
                  type="button"
                  onClick={() => {
                    onSelectOwner(selectedOwner === o.name ? '' : o.name);
                    setMobileMenu(false);
                  }}
                  className={`w-full px-3 py-1.5 rounded-xl flex items-center justify-between text-[12.5px] transition cursor-pointer ${
                    selectedOwner === o.name
                      ? 'bg-[#FFF5D6] text-[#854D0E] font-semibold'
                      : 'text-[#6E625B] hover:bg-[#FAF6F1]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <User size={13} />
                    <span>{o.name}</span>
                  </span>
                  <span className="text-[11px] opacity-65">{o.count}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-[#F2ECE6] flex items-center gap-1.5">
        {config.mode === 'gas' && (
          <button
            type="button"
            disabled={syncing}
            onClick={onSync}
            className="flex-1 py-2 px-2.5 rounded-xl bg-[#FAF6F1] hover:bg-[#F2ECE6] text-xs font-medium text-[#5C514B] inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowsClockwise size={14} className={syncing ? 'animate-spin' : ''} />
            Đồng bộ
          </button>
        )}
        <button
          type="button"
          onClick={onOpenSettings}
          className="flex-1 py-2 px-2.5 rounded-xl bg-[#FAF6F1] hover:bg-[#F2ECE6] text-xs font-medium text-[#5C514B] inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <GearSix size={14} />
          Cài đặt
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col bg-[#FAF8F5] text-[#2B2523] overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 px-2.5 sm:px-6 bg-white border-b border-[#EFEAE4] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenu(true)}
            aria-label="Menu"
            className="lg:hidden p-1.5 rounded-lg text-[#6E625B] hover:bg-[#FAF6F1] shrink-0"
          >
            <List size={18} />
          </button>
          <span className="lg:hidden">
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
            placeholder="Tìm prompt học Y..."
            className="w-full h-9.5 pl-9.5 pr-8 text-xs rounded-full bg-[#FAF6F1] border border-[#ECE4DC] focus:bg-white focus:outline-none focus:border-[#F43F5E] transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9B8E86]"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {config.mode === 'gas' && (
            <button
              type="button"
              disabled={syncing}
              onClick={onSync}
              aria-label="Đồng bộ Sheet"
              title="Đồng bộ Sheet"
              className="lg:hidden p-2 rounded-full bg-[#FAF6F1] hover:bg-[#EFE6DC] text-[#5C514B] cursor-pointer"
            >
              <ArrowsClockwise size={15} className={syncing ? 'animate-spin' : ''} />
            </button>
          )}
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={onOpenCreate}
            className="h-9 px-3 sm:px-4 rounded-full bg-[#F43F5E] hover:bg-[#E11D48] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-[0_3px_10px_rgba(244,63,94,0.25)] cursor-pointer"
          >
            <Plus size={15} weight="bold" />
            <span className="sm:hidden">Mới</span>
            <span className="hidden sm:inline">Tạo Prompt</span>
          </motion.button>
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

        {/* Bento Gallery */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {/* Mobile search */}
          <div className="sm:hidden mb-4 relative">
            <MagnifyingGlass
              size={15}
              className="text-[#9B8E86] absolute left-3.5 top-1/2 -translate-y-1/2"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Tìm prompt học Y..."
              className="w-full h-9.5 pl-9.5 pr-8 text-xs rounded-full bg-white border border-[#ECE4DC] focus:outline-none"
            />
          </div>

          {filteredPrompts.length === 0 ? (
            <div className="max-w-lg mx-auto mt-10 bg-[#FFF5D6] border border-[#F5DF9D] rounded-3xl p-8 text-center space-y-4">
              <div className="flex justify-center">
                <MedicalClipboardDoodle size={108} />
              </div>
              <h2 className="text-lg font-bold text-[#573B0B]">
                {prompts.length === 0
                  ? 'Bảng sticker Prompt đang đợi bạn!'
                  : 'Không tìm thấy prompt nào'}
              </h2>
              <p className="text-xs text-[#785923] leading-relaxed">
                {prompts.length === 0
                  ? 'Mỗi prompt bạn tạo hoặc đồng bộ từ Google Sheet sẽ hóa thành một thẻ pastel có sticker Y khoa cực dễ thương.'
                  : 'Thử đổi từ khóa hoặc xóa bộ lọc nhé.'}
              </p>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={prompts.length === 0 ? onOpenCreate : onSelectAll}
                className="px-5 py-2.5 rounded-full bg-[#F43F5E] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-[0_3px_10px_rgba(244,63,94,0.28)] cursor-pointer"
              >
                <Sparkle size={15} weight="duotone" />
                {prompts.length === 0 ? 'Tạo thẻ Prompt đầu tiên' : 'Xem tất cả'}
              </motion.button>
            </div>
          ) : (
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredPrompts.map((item, idx) => {
                const palette = BENTO_PALETTES[idx % BENTO_PALETTES.length];
                const tags = parseTags(item.tags);
                const targetsCount = parseChangeTargets(item.variables).length;
                const pinned = pinnedSet.has(item.id);

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -4, rotate: idx % 2 === 0 ? 0.35 : -0.35 }}
                    transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.22) }}
                    onClick={() => onOpenDetailModal(item)}
                    className={`rounded-[28px] border p-5 sm:p-6 min-h-[270px] flex flex-col justify-between cursor-pointer shadow-[0_4px_16px_rgba(43,37,35,0.05)] ${palette.bg} ${palette.border}`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="pt-1 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onTogglePin(item.id);
                            }}
                            aria-label="Yêu thích"
                            className="p-2 rounded-full bg-white/80 hover:bg-white shadow-2xs transition cursor-pointer"
                          >
                            <Heart
                              size={16}
                              weight={pinned ? 'fill' : 'regular'}
                              className={pinned ? 'text-[#F43F5E]' : 'text-[#7A6F68]'}
                            />
                          </button>
                          <span className="text-[11px] font-mono font-medium text-[#7A6F68]/80">
                            {item.id}
                          </span>
                        </div>
                        <BentoSticker index={idx} />
                      </div>

                      <h3 className="text-[17px] sm:text-lg font-bold text-[#2B2523] leading-snug mb-2 line-clamp-2">
                        {item.title || '(Chưa đặt tên)'}
                      </h3>

                      <p className="text-[13px] text-[#5C514B] line-clamp-3 leading-relaxed mb-4">
                        {item.prompt_content}
                      </p>

                      {(tags.length > 0 || targetsCount > 0) && (
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {tags.slice(0, 3).map((t) => (
                            <span
                              key={t}
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${palette.badge}`}
                            >
                              {t}
                            </span>
                          ))}
                          {targetsCount > 0 && (
                            <span className="px-2.5 py-0.5 rounded-full bg-white/85 text-[11px] font-semibold text-[#5C514B]">
                              {targetsCount} mục thay đổi
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={(e) =>
                        quickCopy(e, item.id, item.prompt_content, item.title)
                      }
                      className={`w-full py-3 px-4 rounded-full border text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer ${palette.button}`}
                    >
                      {copiedId === item.id ? (
                        <Check size={15} weight="bold" />
                      ) : (
                        <CopySimple size={15} />
                      )}
                      <span>{copiedId === item.id ? 'Đã sao chép!' : 'Sao chép Prompt'}</span>
                    </motion.button>
                  </motion.div>
                );
              })}

              {/* 2x2 Summary Bento Cluster (matching mockup) */}
              <div className="grid grid-cols-2 gap-3.5 min-h-[270px]">
                <div className="rounded-[26px] bg-[#FFF5D6] border border-[#F5DF9D] p-5 flex flex-col justify-center items-center text-center shadow-[0_3px_10px_rgba(43,37,35,0.03)]">
                  <div className="text-3xl font-bold text-[#573B0B] tabular-nums">
                    {prompts.length}
                  </div>
                  <div className="text-xs font-semibold text-[#854D0E] mt-1">Prompts</div>
                </div>
                <button
                  type="button"
                  onClick={onToggleOnlyPinned}
                  className="rounded-[26px] bg-[#FFE7EC] border border-[#FBC5D0] hover:bg-[#FFD9E1] p-5 flex flex-col justify-center items-center text-center shadow-[0_3px_10px_rgba(43,37,35,0.03)] transition cursor-pointer"
                >
                  <Heart size={24} weight="fill" className="text-[#E11D48] mb-1.5" />
                  <div className="text-xs font-semibold text-[#881337]">
                    {pinnedCount} Yêu thích
                  </div>
                </button>
                <div className="rounded-[26px] bg-[#E4F2FE] border border-[#BFE0FA] p-5 flex flex-col justify-center items-center text-center shadow-[0_3px_10px_rgba(43,37,35,0.03)]">
                  <div className="text-2xl font-bold text-[#1E40AF] tabular-nums">
                    {tagStats.length}
                  </div>
                  <div className="text-xs font-semibold text-[#1E3A8A] mt-1">Chuyên khoa</div>
                </div>
                <button
                  type="button"
                  onClick={onOpenCreate}
                  className="rounded-[26px] bg-[#F2EBFF] border border-[#DCCCF8] hover:bg-[#E9DCFF] p-5 flex flex-col justify-center items-center text-center shadow-[0_3px_10px_rgba(43,37,35,0.03)] transition cursor-pointer"
                >
                  <Sparkle size={24} weight="duotone" className="text-[#6D28D9] mb-1.5" />
                  <div className="text-xs font-semibold text-[#4C1D95]">Tạo thẻ mới</div>
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
