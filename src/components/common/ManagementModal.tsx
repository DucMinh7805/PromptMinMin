import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowsClockwise,
  CheckCircle,
  CircleNotch,
  Copy,
  FileCode,
  FileText,
  GearSix,
  Key,
  LockSimple,
  MagnifyingGlass,
  PencilSimple,
  PlugsConnected,
  Plus,
  ShieldCheck,
  Trash,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
import type { AppConfig, PromptItem } from '../../types/prompt';
import { pingGas, verifyWriteInGas } from '../../services/gasApi';
import {
  exportPromptsJson,
  exportPromptsMarkdown,
  getPromptMeta,
  matchesPromptSearch,
  parseChangeTargets,
} from '../../utils/promptUtils';

interface ManagementModalProps {
  config: AppConfig;
  prompts: PromptItem[];
  syncing: boolean;
  lastSync: string;
  onSync: () => void;
  onOpenCreate: () => void;
  onOpenEdit: (prompt: PromptItem) => void;
  onDuplicate: (prompt: PromptItem) => void;
  onDelete: (id: string) => Promise<void>;
  onSaveConfig: (next: AppConfig) => void;
  onClose: () => void;
}

export function ManagementModal({
  config,
  prompts,
  syncing,
  lastSync,
  onSync,
  onOpenCreate,
  onOpenEdit,
  onDuplicate,
  onDelete,
  onSaveConfig,
  onClose,
}: ManagementModalProps) {
  const [tab, setTab] = useState<'prompts' | 'settings'>('prompts');
  const [search, setSearch] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Server write authorization state
  const isGasMode = config.mode === 'gas' && Boolean(config.gasUrl);
  const [authStatus, setAuthStatus] = useState<'checking' | 'locked' | 'unlocked'>(
    isGasMode ? 'checking' : 'unlocked'
  );
  const [writeProtected, setWriteProtected] = useState<boolean | null>(
    isGasMode ? null : false
  );
  const [authInput, setAuthInput] = useState(config.passcode || '');
  const [authError, setAuthError] = useState('');
  const [verifying, setVerifying] = useState(false);

  // Settings form state
  const [mode, setMode] = useState(config.mode);
  const [gasUrl, setGasUrl] = useState(config.gasUrl);
  const [passcode, setPasscode] = useState(config.passcode);
  const [ownerName, setOwnerName] = useState(config.ownerName);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!isGasMode) return;

    let cancelled = false;
    (async () => {
      try {
        const ping = await pingGas(config.gasUrl, config.passcode);
        if (cancelled) return;
        const isProtected = Boolean(ping.writeProtected);
        setWriteProtected(isProtected);

        if (!isProtected) {
          setAuthStatus('unlocked');
          return;
        }

        await verifyWriteInGas(config.gasUrl, config.passcode);
        if (cancelled) return;
        setAuthStatus('unlocked');
      } catch (err) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : 'Cần xác thực quyền quản trị.';
        // If old GAS doesn't have verify_write yet, ping already succeeded -> unlock with warning
        if (msg.includes('Action không hợp lệ')) {
          setWriteProtected(false);
          setAuthStatus('unlocked');
        } else {
          setWriteProtected(true);
          setAuthStatus('locked');
          if (config.passcode) setAuthError(msg);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isGasMode, config.gasUrl, config.passcode]);

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    const candidate = authInput.trim();
    setVerifying(true);
    setAuthError('');
    try {
      await verifyWriteInGas(config.gasUrl, candidate);
      const nextConfig: AppConfig = { ...config, passcode: candidate };
      setPasscode(candidate);
      onSaveConfig(nextConfig);
      setAuthStatus('unlocked');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Mã quản trị không đúng.');
    } finally {
      setVerifying(false);
    }
  }

  async function handleTestConnection() {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await pingGas(gasUrl, passcode);
      setTestResult({
        ok: true,
        message: `Kết nối thành công · Tab "${res.sheetName}" đang có ${res.count ?? 0} prompt.${
          res.writeProtected ? ' (Đã bật khóa ghi phía máy chủ)' : ' (Chưa đặt WRITE_KEY)'
        }`,
      });
    } catch (err) {
      setTestResult({
        ok: false,
        message: err instanceof Error ? err.message : 'Không kết nối được GAS.',
      });
    } finally {
      setTesting(false);
    }
  }

  function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    const cleanUrl = gasUrl.trim();
    onSaveConfig({
      mode: mode === 'gas' && cleanUrl ? 'gas' : 'local',
      gasUrl: cleanUrl,
      passcode: passcode.trim(),
      ownerName: ownerName.trim() || 'Minh',
    });
  }

  const filtered = useMemo(
    () => prompts.filter((p) => matchesPromptSearch(p, search)),
    [prompts, search]
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 bg-[#2B2523]/35 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 8 }}
        transition={{ type: 'spring', stiffness: 440, damping: 34 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[90vh] bg-[#FFFDFB] rounded-3xl shadow-[0_24px_60px_rgba(43,37,35,0.2)] border border-[#ECE2DA] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-[#F1E8E1] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-2xl bg-[#FFE4EA] text-[#E11D48] flex items-center justify-center shrink-0">
              <ShieldCheck size={19} weight="duotone" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[#2B2523]">Khu quản lý Kho Prompt</h2>
              <p className="text-[11px] text-[#8A7E77]">
                {lastSync ? `Đồng bộ gần nhất: ${lastSync}` : `${prompts.length} prompt hiện có`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {authStatus === 'unlocked' && config.mode === 'gas' && (
              <button
                type="button"
                disabled={syncing}
                onClick={onSync}
                className="px-3 py-2 rounded-xl bg-[#FAF4EF] hover:bg-[#EFE5DD] text-[#5C514B] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowsClockwise size={14} className={syncing ? 'animate-spin' : ''} />
                <span>Đồng bộ</span>
              </button>
            )}
            {authStatus === 'unlocked' && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCreate();
                }}
                className="px-3.5 py-2 rounded-xl bg-[#F43F5E] hover:bg-[#E11D48] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-[0_2px_8px_rgba(244,63,94,0.25)] cursor-pointer"
              >
                <Plus size={14} weight="bold" />
                <span>Tạo Prompt</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="p-2 rounded-xl text-[#8A7E77] hover:text-[#2B2523] hover:bg-[#F7EFEA] cursor-pointer"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {/* Auth Gate */}
        {authStatus === 'checking' && (
          <div className="p-10 flex flex-col items-center justify-center gap-3 text-xs text-[#7A6F68]">
            <CircleNotch size={24} className="animate-spin text-[#F43F5E]" />
            <span>Đang kiểm tra quyền ghi trên máy chủ...</span>
          </div>
        )}

        {authStatus === 'locked' && (
          <form onSubmit={handleUnlock} className="p-6 sm:p-8 max-w-md mx-auto w-full space-y-4">
            <div className="flex flex-col items-center text-center space-y-2">
              <span className="w-12 h-12 rounded-2xl bg-[#FFE4EA] text-[#E11D48] flex items-center justify-center">
                <LockSimple size={24} weight="duotone" />
              </span>
              <h3 className="text-base font-bold text-[#2B2523]">Xác thực quyền quản trị</h3>
              <p className="text-xs text-[#7A6F68] leading-relaxed">
                Máy chủ Google Sheet đã bật khóa ghi. Nhập mã quản trị để mở khóa Tạo, Sửa, Nhân
                bản và Xóa prompt.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5C514B] mb-1">
                Mã quản trị (WRITE_KEY)
              </label>
              <div className="relative">
                <Key
                  size={15}
                  className="text-[#9B8E86] absolute left-3.5 top-1/2 -translate-y-1/2"
                />
                <input
                  type="password"
                  value={authInput}
                  onChange={(e) => setAuthInput(e.target.value)}
                  placeholder="Nhập mã quản trị..."
                  autoFocus
                  className="w-full h-10 pl-9.5 pr-3.5 text-sm rounded-xl border border-[#E7DDD5] bg-white focus:outline-none focus:border-[#F43F5E]"
                />
              </div>
            </div>

            {authError && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-[#FFE4EA] text-[#BE123C] text-xs">
                <WarningCircle size={15} className="shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={verifying}
              className="w-full py-2.5 rounded-xl bg-[#F43F5E] hover:bg-[#E11D48] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {verifying && <CircleNotch size={14} className="animate-spin" />}
              <span>Mở khóa Khu quản lý</span>
            </button>
          </form>
        )}

        {/* Unlocked Management Workspace */}
        {authStatus === 'unlocked' && (
          <>
            {/* Tabs + Security Reminder */}
            <div className="px-5 sm:px-6 pt-3 pb-2 border-b border-[#F4EDE6] space-y-2.5">
              {config.mode === 'gas' && writeProtected === false && (
                <div className="flex items-start gap-2 p-2.5 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] text-[11.5px] text-[#92400E]">
                  <WarningCircle size={15} weight="fill" className="shrink-0 mt-0.5 text-[#D97706]" />
                  <span>
                    Máy chủ Google Apps Script chưa đặt <code>WRITE_KEY</code>. Nếu trang web chia
                    sẻ công khai, hãy cập nhật <code>gas/Code.gs</code> và đặt <code>WRITE_KEY</code>{' '}
                    để máy chủ từ chối ghi trái phép.
                  </span>
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTab('prompts')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    tab === 'prompts'
                      ? 'bg-[#FFE4EA] text-[#BE123C]'
                      : 'text-[#6E625B] hover:bg-[#FAF4EF]'
                  }`}
                >
                  Danh sách Prompt ({prompts.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('settings')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
                    tab === 'settings'
                      ? 'bg-[#FFE4EA] text-[#BE123C]'
                      : 'text-[#6E625B] hover:bg-[#FAF4EF]'
                  }`}
                >
                  <GearSix size={14} />
                  <span>Kết nối Sheet & Sao lưu</span>
                </button>
              </div>
            </div>

            {tab === 'prompts' ? (
              <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                <div className="px-5 sm:px-6 py-3 border-b border-[#F4EDE6]">
                  <div className="relative">
                    <MagnifyingGlass
                      size={15}
                      className="text-[#9B8E86] absolute left-3.5 top-1/2 -translate-y-1/2"
                    />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Tìm prompt theo tên, mã PRM, nhóm việc..."
                      className="w-full h-9.5 pl-9.5 pr-8 text-xs rounded-xl bg-[#FAF6F1] border border-[#E7DDD5] focus:bg-white focus:outline-none focus:border-[#F43F5E]"
                    />
                    {search && (
                      <button
                        type="button"
                        onClick={() => setSearch('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9B8E86]"
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5">
                  {filtered.length === 0 ? (
                    <div className="py-10 text-center text-xs text-[#8A7E77]">
                      Không có prompt nào khớp từ khóa.
                    </div>
                  ) : (
                    filtered.map((item) => {
                      const meta = getPromptMeta(item);
                      const varCount = parseChangeTargets(item.variables).length;
                      const confirming = confirmDeleteId === item.id;

                      return (
                        <div
                          key={item.id}
                          className="p-3.5 rounded-2xl border border-[#ECE2DA] bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="px-2 py-0.5 rounded-md bg-[#F7EFEA] text-[#6E625B] text-[10.5px] font-mono font-semibold">
                                {item.id}
                              </span>
                              {meta.status === 'recommended' && (
                                <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#166534] text-[10.5px] font-semibold">
                                  Khuyên dùng
                                </span>
                              )}
                              {meta.status === 'legacy' && (
                                <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-[10.5px] font-semibold">
                                  Bản cũ
                                </span>
                              )}
                              {meta.taskGroups.map((g) => (
                                <span
                                  key={g}
                                  className="px-2 py-0.5 rounded-full bg-[#FAF4EF] text-[#7A6F68] text-[10.5px] font-medium"
                                >
                                  {g}
                                </span>
                              ))}
                              {varCount > 0 && (
                                <span className="px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-[10.5px] font-medium">
                                  {varCount} biến
                                </span>
                              )}
                            </div>

                            <div className="text-sm font-bold text-[#2B2523] truncate">
                              {item.title || '(Chưa đặt tên)'}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenEdit(item);
                              }}
                              className="px-2.5 py-1.5 rounded-xl bg-[#FAF4EF] hover:bg-[#EFE5DD] text-[#5C514B] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <PencilSimple size={13} />
                              <span>Sửa</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onDuplicate(item);
                              }}
                              className="px-2.5 py-1.5 rounded-xl bg-[#FAF4EF] hover:bg-[#EFE5DD] text-[#5C514B] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Copy size={13} />
                              <span>Nhân bản</span>
                            </button>

                            {!confirming ? (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="px-2.5 py-1.5 rounded-xl text-[#BE123C] hover:bg-[#FFE4EA] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Trash size={13} />
                                <span>Xóa</span>
                              </button>
                            ) : (
                              <div className="inline-flex items-center gap-1 bg-[#FFE4EA] px-2 py-1 rounded-xl">
                                <button
                                  type="button"
                                  disabled={deletingId === item.id}
                                  onClick={async () => {
                                    setDeletingId(item.id);
                                    try {
                                      await onDelete(item.id);
                                      setConfirmDeleteId(null);
                                    } finally {
                                      setDeletingId(null);
                                    }
                                  }}
                                  className="px-2 py-0.5 rounded-lg bg-[#E11D48] text-white text-[11px] font-semibold cursor-pointer"
                                >
                                  {deletingId === item.id ? '...' : 'Xác nhận'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="text-[11px] text-[#6E625B] px-1 cursor-pointer"
                                >
                                  Hủy
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSaveSettings}
                className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5"
              >
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#F5EDE7]">
                  <button
                    type="button"
                    onClick={() => setMode('gas')}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      mode === 'gas'
                        ? 'bg-white text-[#E11D48] shadow-xs'
                        : 'text-[#7A6F68] hover:text-[#2B2523]'
                    }`}
                  >
                    Google Sheet (GAS)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('local')}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      mode === 'local'
                        ? 'bg-white text-[#2B2523] shadow-xs'
                        : 'text-[#7A6F68] hover:text-[#2B2523]'
                    }`}
                  >
                    Lưu trên máy
                  </button>
                </div>

                {mode === 'gas' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#5C514B] mb-1">
                        Link Web App Apps Script (/exec)
                      </label>
                      <input
                        type="url"
                        value={gasUrl}
                        onChange={(e) => setGasUrl(e.target.value)}
                        placeholder="https://script.google.com/macros/s/.../exec"
                        className="w-full px-3.5 py-2 text-xs font-mono rounded-xl border border-[#E7DDD5] bg-white focus:outline-none focus:border-[#E11D48] transition"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#5C514B] mb-1">
                          Tên mặc định của bạn
                        </label>
                        <input
                          type="text"
                          value={ownerName}
                          onChange={(e) => setOwnerName(e.target.value)}
                          placeholder="Vd: MinMin"
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E7DDD5] bg-white focus:outline-none focus:border-[#E11D48] transition"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#5C514B] mb-1">
                          Mã quản trị ghi (WRITE_KEY)
                        </label>
                        <input
                          type="password"
                          value={passcode}
                          onChange={(e) => setPasscode(e.target.value)}
                          placeholder="Khớp với WRITE_KEY trên GAS"
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E7DDD5] bg-white focus:outline-none focus:border-[#E11D48] transition"
                        />
                      </div>
                    </div>

                    <div>
                      <button
                        type="button"
                        disabled={testing || !gasUrl.trim()}
                        onClick={handleTestConnection}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E7DDD5] bg-[#FAF4EF] hover:bg-[#F3EAE3] text-[#5C514B] text-xs font-semibold disabled:opacity-50 cursor-pointer"
                      >
                        {testing ? (
                          <CircleNotch size={14} className="animate-spin text-[#E11D48]" />
                        ) : (
                          <PlugsConnected size={14} className="text-[#2563EB]" />
                        )}
                        Kiểm tra kết nối
                      </button>
                    </div>

                    {testResult && (
                      <div
                        className={`flex items-start gap-2 p-3 rounded-xl text-xs border ${
                          testResult.ok
                            ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1E40AF]'
                            : 'bg-[#FFE4EA] border-[#FECDD6] text-[#BE123C]'
                        }`}
                      >
                        {testResult.ok ? (
                          <CheckCircle size={15} weight="fill" className="shrink-0 mt-0.5" />
                        ) : (
                          <WarningCircle size={15} className="shrink-0 mt-0.5" />
                        )}
                        <span>{testResult.message}</span>
                      </div>
                    )}
                  </div>
                )}

                {mode === 'local' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#5C514B] mb-1">
                      Tên mặc định của bạn
                    </label>
                    <input
                      type="text"
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      placeholder="Vd: MinMin"
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E7DDD5] bg-white focus:outline-none focus:border-[#E11D48] transition"
                    />
                  </div>
                )}

                <div className="pt-4 border-t border-[#F1E8E1]">
                  <div className="text-xs font-semibold text-[#5C514B] mb-2.5">
                    Xuất bản sao lưu ({prompts.length} prompt)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={prompts.length === 0}
                      onClick={() => exportPromptsJson(prompts)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E7DDD5] bg-white hover:bg-[#FAF4EF] disabled:opacity-50 text-xs font-medium text-[#5C514B] cursor-pointer"
                    >
                      <FileCode size={15} className="text-[#D97706]" />
                      Tải .JSON
                    </button>
                    <button
                      type="button"
                      disabled={prompts.length === 0}
                      onClick={() => exportPromptsMarkdown(prompts)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E7DDD5] bg-white hover:bg-[#FAF4EF] disabled:opacity-50 text-xs font-medium text-[#5C514B] cursor-pointer"
                    >
                      <FileText size={15} className="text-[#2563EB]" />
                      Tải .MD
                    </button>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#F1E8E1] flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setTab('prompts')}
                    className="px-4 py-2 rounded-xl border border-[#E7DDD5] text-xs font-semibold text-[#6E625B] hover:bg-[#FAF4EF] cursor-pointer"
                  >
                    Quay lại
                  </button>
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.96 }}
                    className="px-5 py-2 rounded-xl bg-[#F43F5E] hover:bg-[#E11D48] text-white text-xs font-semibold shadow-[0_3px_10px_rgba(244,63,94,0.28)] cursor-pointer"
                  >
                    Lưu cài đặt
                  </motion.button>
                </div>
              </form>
            )}
          </>
        )}
      </motion.div>
    </motion.div>
  );
}
