import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { X, Copy, Check, Share2, QrCode, Download, ExternalLink, ShieldCheck, Gamepad2 } from 'lucide-react';
import { GameItem } from '../types/game';

interface ShareModalProps {
  isOpen: boolean;
  game?: GameItem | null;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  game,
  onClose
}) => {
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  // Construct URL for sharing
  const shareUrl = typeof window !== 'undefined'
    ? game
      ? `${window.location.origin}${window.location.pathname}?play=${game.id}&mode=student`
      : `${window.location.origin}${window.location.pathname}?mode=student`
    : '';

  useEffect(() => {
    if (shareUrl) {
      QRCode.toDataURL(shareUrl, {
        width: 320,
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
  }, [shareUrl, isOpen]);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadQR = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = game
      ? `MaQR_${game.title.replace(/\s+/g, '_')}_HocSinh.png`
      : `MaQR_KhoGameTieuHoc_HocSinh.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl border border-sky-100 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-sky-50 via-blue-50 to-indigo-50 border-b border-sky-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-500 text-white flex items-center justify-center shadow-xs">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 font-display">
                {game ? `Chia Sẻ Trò Chơi: ${game.title}` : 'Chia Sẻ Kho Game Cho Học Sinh'}
              </h2>
              <p className="text-xs text-slate-500">
                Tất cả học sinh dùng chung dữ liệu trực tuyến qua một đường link
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {/* Student Mode Notice */}
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs text-emerald-900 leading-relaxed">
              <strong>Đã bật Chế độ Học sinh an toàn:</strong> Người nhận khi mở link này chỉ có thể chơi game, không thể sửa mã, xóa bài hoặc thay đổi cài đặt của thầy cô.
            </div>
          </div>

          {/* QR Code Container */}
          <div className="flex flex-col items-center justify-center bg-sky-50/50 border border-sky-100 rounded-2xl p-4">
            {qrDataUrl ? (
              <div className="bg-white p-3 rounded-2xl shadow-xs border border-sky-100">
                <img
                  src={qrDataUrl}
                  alt="Mã QR Chơi Game"
                  className="w-48 h-48 sm:w-56 sm:h-56 object-contain"
                />
              </div>
            ) : (
              <div className="w-48 h-48 bg-slate-100 animate-pulse rounded-2xl" />
            )}
            <p className="text-xs text-slate-600 font-medium mt-3 text-center">
              Quét mã QR bằng iPad, máy tính bảng hoặc điện thoại thông minh để vào chơi ngay
            </p>
            <button
              onClick={handleDownloadQR}
              className="mt-2.5 px-3.5 py-1.5 bg-white border border-sky-200 hover:bg-sky-50 text-sky-700 text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Tải ảnh mã QR về máy (để in hoặc dán slide)</span>
            </button>
          </div>

          {/* Copy Link Section */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Đường dẫn liên kết (Link) chia sẻ:
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-700 select-all outline-none"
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
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <a
            href={shareUrl}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-bold text-sky-600 hover:text-sky-700 hover:underline flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Thử mở bằng tab mới</span>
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
