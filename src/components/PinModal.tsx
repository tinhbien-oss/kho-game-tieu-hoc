import React, { useEffect, useState } from 'react';
import { X, Lock, KeyRound, AlertCircle, Eye, EyeOff, ShieldAlert } from 'lucide-react';
import { apiService } from '../services/api';
import { validateNewPin, pinStrength, MIN_PIN_LENGTH, MAX_PIN_LENGTH } from '../services/pinRules';

interface PinModalProps {
  isOpen: boolean;
  mode: 'unlock' | 'change';
  onClose: () => void;
  onSuccess: () => void;
  // true: nhắc đổi PIN mặc định ngay sau khi mở khóa (điền sẵn PIN hiện tại)
  forced?: boolean;
  currentPinPrefill?: string;
}

const STRENGTH_LABEL = ['Quá yếu', 'Tạm được', 'Khá mạnh', 'Rất mạnh'];
const STRENGTH_COLOR = ['bg-rose-400', 'bg-amber-400', 'bg-lime-500', 'bg-emerald-500'];

export const PinModal: React.FC<PinModalProps> = ({ isOpen, mode, onClose, onSuccess, forced, currentPinPrefill }) => {
  const [pin, setPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Xóa sạch ô nhập mỗi lần mở lại để không lộ mã PIN cũ
  useEffect(() => {
    if (isOpen) {
      setPin(mode === 'change' && forced && currentPinPrefill ? currentPinPrefill : '');
      setNewPin('');
      setConfirmPin('');
      setShowPin(false);
      setErrorMsg('');
      setIsSubmitting(false);
    }
  }, [isOpen, mode, forced, currentPinPrefill]);

  if (!isOpen) return null;

  const strength = pinStrength(newPin);
  const inputType = showPin ? 'text' : 'password';
  const inputCls =
    'w-full text-center text-xl tracking-widest font-mono py-2.5 bg-slate-50 border border-slate-200 focus:border-sky-500 focus:bg-white rounded-xl outline-none transition-all';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (mode === 'change') {
      const rule = validateNewPin(newPin, pin);
      if (rule) return setErrorMsg(rule);
      if (newPin !== confirmPin) return setErrorMsg('Hai lần nhập mã PIN mới chưa trùng khớp');
    }

    setIsSubmitting(true);
    try {
      if (mode === 'unlock') {
        const ok = await apiService.verifyTeacherPin(pin);
        if (ok) {
          onSuccess();
          onClose();
        } else {
          setErrorMsg('Mã PIN giáo viên chưa đúng');
        }
      } else {
        const ok = await apiService.changeTeacherPin(pin, newPin);
        if (ok) {
          onSuccess();
          onClose();
        } else {
          setErrorMsg('Mã PIN hiện tại không chính xác');
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Có lỗi xảy ra khi xác thực mã PIN');
    } finally {
      setIsSubmitting(false);
    }
  };

  const canSubmit = mode === 'unlock' ? !!pin : !!pin && !!newPin && !!confirmPin;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-sm w-full p-6 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center shadow-xs">
            {mode === 'unlock' ? <Lock className="w-6 h-6" /> : <KeyRound className="w-6 h-6" />}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <h3 className="text-lg font-bold text-slate-900 mb-1 font-display">
          {mode === 'unlock' ? 'Xác Thực Giáo Viên' : 'Đổi Mã PIN Giáo Viên'}
        </h3>
        <p className="text-xs text-slate-500 mb-4 leading-relaxed">
          {mode === 'unlock'
            ? 'Nhập mã PIN để mở khóa quyền thêm, chỉnh sửa và quản lý kho trò chơi.'
            : `Mã PIN mới gồm ${MIN_PIN_LENGTH}-${MAX_PIN_LENGTH} ký tự (số hoặc chữ), không dùng dãy dễ đoán như 123456.`}
        </p>

        {forced && mode === 'change' && (
          <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Bạn đang dùng mã PIN mặc định mà ai cũng biết. Hãy đặt mã mới để học sinh không vào được Chế độ Giáo viên.</span>
          </div>
        )}

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-700">
                {mode === 'unlock' ? 'Mã PIN Giáo viên' : 'Mã PIN hiện tại'}
              </label>
              <button
                type="button"
                onClick={() => setShowPin((v) => !v)}
                className="text-[11px] text-slate-500 hover:text-sky-600 flex items-center gap-1 cursor-pointer"
              >
                {showPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showPin ? 'Ẩn' : 'Hiện'}
              </button>
            </div>
            <input
              type={inputType}
              maxLength={MAX_PIN_LENGTH}
              autoFocus
              autoComplete="off"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="••••••"
              className={inputCls}
              required
            />
          </div>

          {mode === 'change' && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Mã PIN mới (ít nhất {MIN_PIN_LENGTH} ký tự)
                </label>
                <input
                  type={inputType}
                  maxLength={MAX_PIN_LENGTH}
                  autoComplete="new-password"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  placeholder="••••••"
                  className={inputCls}
                  required
                />
                {newPin && (
                  <div className="mt-2">
                    <div className="flex gap-1">
                      {[0, 1, 2].map((i) => (
                        <div
                          key={i}
                          className={`h-1.5 flex-1 rounded-full ${i < Math.max(strength, 1) ? STRENGTH_COLOR[strength] : 'bg-slate-200'}`}
                        />
                      ))}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">Độ mạnh: {STRENGTH_LABEL[strength]}</p>
                  </div>
                )}
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Nhập lại mã PIN mới</label>
                <input
                  type={inputType}
                  maxLength={MAX_PIN_LENGTH}
                  autoComplete="new-password"
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value)}
                  placeholder="••••••"
                  className={inputCls}
                  required
                />
              </div>
            </>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors cursor-pointer"
            >
              {forced ? 'Để sau' : 'Hủy'}
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !canSubmit}
              className="px-5 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 disabled:opacity-50 text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
            >
              {isSubmitting ? 'Đang kiểm tra...' : mode === 'unlock' ? 'Mở Khóa' : 'Lưu Mã Mới'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
