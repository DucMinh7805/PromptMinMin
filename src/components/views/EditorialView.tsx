import { useMemo, useState, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowCounterClockwise,
  ArrowsClockwise,
  BookmarkSimple,
  Check,
  CopySimple,
  GearSix,
  List,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Trash,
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
import { EditorialHeartLineArt, EtherealMLogo } from '../MedicalStickers';
import { StyleSwitcher } from '../common/StyleSwitcher';
import type { WorkspaceViewProps } from './viewTypes';

function renderVars(text: string, values: Record<string, string>): ReactNode[] {
  return buildRenderSegments(text, values).map((seg, idx) =>
    seg.status === 'filled' ? (
      <span
        key={idx}
        className="px-1.5 py-0.5 mx-0.5 rounded bg-[#DBEAFE] text-[#1E40AF] ring-1 ring-[#93C5FD] font-semibold text-[13.5px]"
      >
        {seg.text}
      </span>
    ) : seg.status === 'pending' ? (
      <span
        key={idx}
        className="px-1.5 py-0.5 mx-0.5 rounded bg-[#FDE8E2] text-[#9A3412] font-mono text-[13px]"
      >
        {seg.text}
      </span>
    ) : (
      <span key={idx}>{seg.text}</span>
    )
  );
}

export function EditorialView(props: WorkspaceViewProps) {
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
    searchQuery,
    tagStats,
    onSelectAll,
    onToggleOnlyPinned,
    onToggleTag,
    onSearchChange,
    onSelectPrompt,
    onOpenCreate,
    onOpenEdit,
    onDelete,
    onTogglePin,
    onCopied,
    onSync,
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

  const isAll = !onlyPinned && selectedTags.length === 0;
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

  const indexSidebar = (
    <div className="h-full w-[232px] bg-[#FAF7F2] border-r border-[#EAE1D5] flex flex-col select-none">
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
        <div>
          <div className="px-2 mb-2 text-[10.5px] font-bold tracking-[0.08em] uppercase text-[#9A8F82]">
            Danh mục chuyên khoa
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
                  className={`w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between text-[13px] transition cursor-pointer ${
                    active
                      ? 'bg-[#F3EBE1] text-[#C2410C] font-semibold'
                      : 'text-[#524940] hover:bg-[#F3EBE1]/60'
                  }`}
                >
                  <span className="truncate">{t.name}</span>
                  <span className="text-xs opacity-60">{t.count}</span>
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
                    setVarValues({});
                    setConfirmDelete(false);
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

      {/* Footer owner / sync */}
      <div className="p-4 border-t border-[#EAE1D5] flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-semibold text-[#2B2523] truncate">
            {config.ownerName || 'Kho Y khoa'}
          </div>
          <div className="text-[11px] text-[#8D8175]">
            {config.mode === 'gas' ? 'Đã nối Google Sheet' : 'Lưu cục bộ'}
          </div>
        </div>

        <div className="flex items-center gap-1">
          {config.mode === 'gas' && (
            <button
              type="button"
              disabled={syncing}
              onClick={onSync}
              title="Đồng bộ Sheet"
              className="p-1.5 rounded-lg text-[#62584E] hover:bg-[#EDE4D8] cursor-pointer"
            >
              <ArrowsClockwise size={15} className={syncing ? 'animate-spin' : ''} />
            </button>
          )}
          <button
            type="button"
            onClick={onOpenSettings}
            title="Cài đặt"
            className="p-1.5 rounded-lg text-[#62584E] hover:bg-[#EDE4D8] cursor-pointer"
          >
            <GearSix size={15} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col bg-[#FDFBF7] text-[#1E293B] overflow-hidden">
      {/* Header */}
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
            placeholder="Tìm kiếm prompt y khoa..."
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
          {config.mode === 'gas' && (
            <button
              type="button"
              disabled={syncing}
              onClick={onSync}
              aria-label="Đồng bộ Sheet"
              title="Đồng bộ Sheet"
              className="lg:hidden p-1.5 rounded-lg bg-white border border-[#E5DACB] text-[#524940] cursor-pointer"
            >
              <ArrowsClockwise size={14} className={syncing ? 'animate-spin' : ''} />
            </button>
          )}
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

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={onOpenCreate}
            className="px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus size={14} weight="bold" />
            <span className="sm:hidden">Mới</span>
            <span className="hidden sm:inline">Viết mới</span>
          </motion.button>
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

        {/* Reading Sheet + Mobile Article Index */}
        <main className="flex-1 overflow-y-auto p-3.5 sm:p-6 lg:px-8">
          {/* Mobile Search & Article Picker */}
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
                placeholder="Tìm kiếm prompt y khoa..."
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
                  const tags = parseTags(p.tags);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        onSelectPrompt(p);
                        setVarValues({});
                        setConfirmDelete(false);
                        setMobileReader(true);
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border transition cursor-pointer ${
                        active
                          ? 'bg-white border-[#C2410C] shadow-xs'
                          : 'bg-white border-[#EAE1D5]'
                      }`}
                    >
                      <div className="text-[10px] font-bold tracking-[0.06em] uppercase text-[#C2410C] mb-1">
                        {tags.slice(0, 2).join(' · ') || 'Lâm sàng'}
                      </div>
                      <div className="font-editorial text-base font-semibold text-[#1E293B] line-clamp-1">
                        {p.title || '(Chưa đặt tên)'}
                      </div>
                      <div className="text-xs text-[#62584E] line-clamp-2 mt-1">
                        {p.prompt_content}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <AnimatePresence mode="wait">
            {!selectedPrompt ? (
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
                    {prompts.length === 0 ? (
                      <>
                        Chưa có mẫu prompt nào trong kho. Bạn có thể bấm <strong>Viết mới</strong>{' '}
                        để tạo bản đầu tiên hoặc dán trực tiếp vào Google Sheet rồi bấm Sync.
                      </>
                    ) : (
                      'Thử đổi từ khóa hoặc xóa bộ lọc đang chọn để xem toàn bộ prompt.'
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={prompts.length === 0 ? onOpenCreate : onSelectAll}
                    className="px-5 py-2.5 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    {prompts.length === 0 ? (
                      <>
                        <Plus size={15} weight="bold" />
                        Viết Prompt đầu tiên
                      </>
                    ) : (
                      'Xem tất cả Prompt'
                    )}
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
                {/* Vintage botanical anatomical heart engraving top-right */}
                <div className="absolute right-2 top-2 sm:right-6 sm:top-4 opacity-40 sm:opacity-95">
                  <EditorialHeartLineArt />
                </div>

                {/* Eyebrow + Meta */}
                <div className="relative z-10 pr-24 sm:pr-44 space-y-2 pb-6 border-b border-[#EFE7DC]">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold tracking-[0.08em] uppercase text-[#C2410C]">
                    <span>{activeTags.join(' · ') || 'Lâm sàng'}</span>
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
                </div>

                {/* Template body */}
                <div className="py-6 space-y-4">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[11px] font-bold tracking-[0.08em] uppercase text-[#C2410C]">
                      Mẫu Prompt (Prompt Template)
                    </span>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(finalText, selectedPrompt.id, selectedPrompt.title)
                        }
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition ${
                          copiedId === selectedPrompt.id
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-[#F3EBE1] text-[#9A3412] hover:bg-[#EADBC8]'
                        }`}
                      >
                        {copiedId === selectedPrompt.id ? (
                          <Check size={13} weight="bold" />
                        ) : (
                          <CopySimple size={13} />
                        )}
                        {copiedId === selectedPrompt.id ? 'Đã chép' : 'Sao chép'}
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
                      <button
                        type="button"
                        onClick={() => onOpenEdit(selectedPrompt)}
                        className="text-xs text-[#62584E] hover:text-[#1E293B] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <PencilSimple size={14} />
                        Sửa
                      </button>
                      {!confirmDelete ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(true)}
                          className="text-xs text-[#8D8175] hover:text-[#C2410C] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash size={14} />
                          Xóa
                        </button>
                      ) : (
                        <span className="text-xs inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              await onDelete(selectedPrompt.id);
                              setConfirmDelete(false);
                            }}
                            className="font-semibold text-[#C2410C] cursor-pointer"
                          >
                            Xác nhận
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(false)}
                            className="text-[#8D8175] cursor-pointer"
                          >
                            Hủy
                          </button>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-[15px] leading-[1.8] text-[#292524] whitespace-pre-wrap break-words select-text">
                    {renderVars(selectedPrompt.prompt_content, varValues)}
                  </div>
                </div>

                {/* Bottom Variable Fill & Copy Bar */}
                <div className="pt-5 border-t border-[#EFE7DC] space-y-3">
                  {activeVars.length > 0 && (
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-semibold text-[#1E293B]">
                        Điền thông số ca bệnh / biến ({activeVars.length} mục — tự thay thế vào mẫu trên khi gõ)
                      </span>
                      {Object.values(varValues).some(Boolean) && (
                        <button
                          type="button"
                          onClick={() => setVarValues({})}
                          className="inline-flex items-center gap-1 text-xs text-[#8D8175] hover:text-[#1E293B] cursor-pointer"
                        >
                          <ArrowCounterClockwise size={13} />
                          Đặt lại
                        </button>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-end gap-3">
                    {activeVars.map((v) => (
                      <div key={v} className="flex-1 min-w-[170px]">
                        <label className="block text-[11px] font-medium text-[#62584E] mb-1">
                          {v}
                        </label>
                        <input
                          type="text"
                          value={varValues[v] || ''}
                          onChange={(e) =>
                            setVarValues((prev) => ({ ...prev, [v]: e.target.value }))
                          }
                          placeholder={`Nhập ${v}...`}
                          className="w-full h-9.5 px-3 text-xs rounded-lg border border-[#E5DACB] bg-[#FAF7F2] focus:bg-white focus:outline-none focus:border-[#C2410C]"
                        />
                      </div>
                    ))}

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() =>
                        handleCopy(finalText, selectedPrompt.id, selectedPrompt.title)
                      }
                      className={`h-9.5 px-5 rounded-lg text-xs font-semibold inline-flex items-center gap-2 text-white shrink-0 ml-auto cursor-pointer ${
                        copiedId === selectedPrompt.id
                          ? 'bg-[#2563EB]'
                          : 'bg-[#C2410C] hover:bg-[#9A3412]'
                      }`}
                    >
                      {copiedId === selectedPrompt.id ? (
                        <Check size={15} weight="bold" />
                      ) : (
                        <CopySimple size={15} />
                      )}
                      <span>
                        {copiedId === selectedPrompt.id ? 'Đã sao chép!' : 'Sao chép Prompt'}
                      </span>
                    </motion.button>
                  </div>
                </div>
              </motion.article>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
