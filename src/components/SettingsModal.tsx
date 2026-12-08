import { useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle,
  CircleNotch,
  FileCode,
  FileText,
  PlugsConnected,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
import type { AppConfig, PromptItem } from '../types/prompt';
import { pingGas } from '../services/gasApi';
import { exportPromptsJson, exportPromptsMarkdown } from '../utils/promptUtils';

interface SettingsModalProps {
  config: AppConfig;
  prompts: PromptItem[];
  lastSync: string;
  onSaveConfig: (next: AppConfig) => void;
  onClose: () => void;
}

export function SettingsModal({
  config,
  prompts,
  lastSync,
  onSaveConfig,
  onClose,
}: SettingsModalProps) {
  const [mode, setMode] = useState(config.mode);
  const [gasUrl, setGasUrl] = useState(config.gasUrl);
  const [passcode, setPasscode] = useState(config.passcode);
  const [ownerName, setOwnerName] = useState(config.ownerName);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  async function handleTestConnection() {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await pingGas(gasUrl, passcode);
      setTestResult({
        ok: true,
        message: `Kết nối thành công · Tab "${res.sheetName}" đang có ${res.count ?? 0} prompt.`,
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

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const cleanUrl = gasUrl.trim();
    onSaveConfig({
      mode: mode === 'gas' && cleanUrl ? 'gas' : 'local',
      gasUrl: cleanUrl,
      passcode: passcode.trim(),
      ownerName: ownerName.trim() || 'Minh',
    });
    onClose();
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#2B2523]/30 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 6 }}
        transition={{ type: 'spring', stiffness: 440, damping: 34 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[90vh] bg-[#FFFDFB] rounded-3xl shadow-[0_20px_50px_rgba(43,37,35,0.16)] border border-[#ECE2DA] flex flex-col overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-[#F1E8E1] flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#2B2523]">
              Cài đặt Google Sheet & Sao lưu
            </h2>
            {lastSync && (
              <p className="text-[11px] font-mono text-[#8A7E77] mt-0.5">
                Đồng bộ gần nhất: {lastSync}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="p-1.5 rounded-xl text-[#8A7E77] hover:text-[#2B2523] hover:bg-[#F7EFEA] cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-5">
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
                    placeholder="Vd: Minh"
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E7DDD5] bg-white focus:outline-none focus:border-[#E11D48] transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5C514B] mb-1">
                    Key bí mật (nếu có)
                  </label>
                  <input
                    type="text"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Để trống nếu không dùng"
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
                placeholder="Vd: Minh"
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
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#E7DDD5] text-xs font-semibold text-[#6E625B] hover:bg-[#FAF4EF] cursor-pointer"
            >
              Đóng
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
      </motion.div>
    </motion.div>
  );
}
