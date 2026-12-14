import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { X, Copy, Check, Monitor, Download, ExternalLink, ShieldCheck, Laptop, Sparkles, Filter, FileCode } from 'lucide-react';
import { SubjectType } from '../types/game';

interface LabExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SUBJECT_OPTIONS: { label: string; value: SubjectType | 'Tất cả' }[] = [
  { label: 'Tất cả các môn học', value: 'Tất cả' },
  { label: 'Tiết Tin học (Gõ phím, thao tác máy)', value: 'Tin học' },
  { label: 'Tiết Toán (Đếm số, tính toán)', value: 'Toán' },
  { label: 'Tiết Tiếng Việt (Từ ngữ, chính tả)', value: 'Tiếng Việt' },
  { label: 'Tiết Tự nhiên & Xã hội', value: 'Tự nhiên & Xã hội' },
];

export const LabExportModal: React.FC<LabExportModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectType | 'Tất cả'>('Tất cả');
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  // Construct independent computer lab link
  const baseUrl = typeof window !== 'undefined'
    ? `${window.location.origin}${window.location.pathname}`
    : '';

  const labUrl = (() => {
    if (!baseUrl) return '';
    const params = new URLSearchParams();
    params.set('mode', 'student');
    params.set('env', 'lab');
    if (selectedSubject !== 'Tất cả') {
      params.set('subject', selectedSubject);
    }
    return `${baseUrl}?${params.toString()}`;
  })();

  useEffect(() => {
    if (labUrl) {
      QRCode.toDataURL(labUrl, {
        width: 340,
        margin: 2,
        color: {
          dark: '#0369a1',
          light: '#ffffff'
        }
      })
        .then((url) => setQrDataUrl(url))
        .catch((err) => console.error('QR code error', err));
    }
    setCopied(false);
  }, [labUrl, isOpen]);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(labUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Download Windows Internet Shortcut (.url) file
  const handleDownloadShortcut = () => {
    if (!labUrl) return;
    const shortcutContent = `[InternetShortcut]\r\nURL=${labUrl}\r\nIconIndex=0\r\n`;
    const blob = new Blob([shortcutContent], { type: 'application/x-mswinurl;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const filename = selectedSubject === 'Tất cả'
      ? 'Kho_Game_Phong_Tin_Hoc.url'
      : `Kho_Game_Tiet_${selectedSubject.replace(/\s+/g, '_')}.url`;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadQR = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `MaQR_Phong_Tin_Hoc_${selectedSubject.replace(/\s+/g, '_')}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl border border-sky-100 max-w-xl w-full overflow-hidden animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-white shadow-xs">
              <Laptop className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold font-display leading-tight">
                Xuất Link Phòng Máy Tính Độc Lập
              </h2>
              <p className="text-xs text-sky-100">
                Dành cho giáo viên cài đặt và phát bài cho học sinh phòng Tin học
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {/* Security & Strict Lab Mode Badge */}
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs text-emerald-950 leading-relaxed">
              <strong>Tự động khóa cứng Chế độ Học sinh an toàn:</strong> Khi máy tính con mở link này, hệ thống sẽ ẩn toàn bộ nút thêm, sửa, xóa và nút mã PIN. Học sinh trên 30-40 máy chỉ có thể chơi game, không lo bị ấn nhầm làm đổi dữ liệu của thầy cô.
            </div>
          </div>

          {/* Subject Filter Preset (for specific class sessions) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-sky-600" />
              <span>Chọn nội dung tiết dạy trên phòng máy (Tùy chọn):</span>
            </label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value as SubjectType | 'Tất cả')}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-sky-500 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 outline-none transition-all cursor-pointer"
            >
              {SUBJECT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Web URL Copy Box */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Đường link Web công khai mở trực tiếp trên trình duyệt máy con:
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={labUrl}
                className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 select-all outline-none"
              />
              <button
                onClick={handleCopy}
                className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
                  copied
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-sky-500 hover:bg-sky-600 text-white shadow-xs'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>Đã chép!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Sao chép</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Shortcut Download Card (Ideal for Teachers to drop onto 30-40 Desktops) */}
          <div className="p-4 bg-sky-50/70 border border-sky-100 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <FileCode className="w-4 h-4 text-sky-600" />
                <h4 className="text-xs font-extrabold text-slate-900">
                  Tải file Shortcut (.url) cho màn hình Desktop
                </h4>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Copy file này dán lên Desktop của các máy tính phòng Tin học. Học sinh chỉ cần nhấp đúp là tự mở ngay!
              </p>
            </div>
            <button
              onClick={handleDownloadShortcut}
              className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Tải Shortcut (.url)</span>
            </button>
          </div>

          {/* QR Code Presentation Box */}
          <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
            {qrDataUrl ? (
              <div className="bg-white p-2 rounded-xl shadow-xs border border-slate-200 shrink-0">
                <img
                  src={qrDataUrl}
                  alt="Mã QR Phòng Máy"
                  className="w-28 h-28 object-contain"
                />
              </div>
            ) : (
              <div className="w-28 h-28 bg-slate-200 animate-pulse rounded-xl shrink-0" />
            )}
            <div className="space-y-2 text-center sm:text-left">
              <h4 className="text-xs font-extrabold text-slate-800">
                Chiếu mã QR lên bảng tương tác / máy chiếu
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Thầy cô có thể chiếu to mã QR lên màn chiếu phía trước lớp để học sinh cầm máy tính bảng hoặc iPad quét vào chơi đồng loạt.
              </p>
              <button
                onClick={handleDownloadQR}
                className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer mx-auto sm:mx-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Tải ảnh mã QR về máy</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <a
            href={labUrl}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-bold text-sky-600 hover:text-sky-700 hover:underline flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Mở thử giao diện phòng máy</span>
          </a>

          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
