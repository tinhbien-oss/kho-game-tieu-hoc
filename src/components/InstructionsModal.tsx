import React from 'react';
import { X, HelpCircle, Laptop, Download, ShieldCheck, Sparkles, CheckCircle2, FileCode } from 'lucide-react';

interface InstructionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InstructionsModal: React.FC<InstructionsModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl border border-sky-100 max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-sky-50 to-blue-50 border-b border-sky-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-500 text-white flex items-center justify-center shadow-xs">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 font-display">
                Cẩm Nang Dành Cho Thầy Cô
              </h2>
              <p className="text-xs text-slate-500">
                Khai thác tối đa Kho Game Học Tập Tiểu Học trong giảng dạy
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm text-slate-700">
          {/* Card 1 */}
          <div className="bg-sky-50/60 border border-sky-100 rounded-2xl p-4">
            <h3 className="font-extrabold text-sky-900 text-sm flex items-center gap-2 mb-2 font-display">
              <FileCode className="w-4 h-4 text-sky-600" />
              <span>1. Tải lên trò chơi HTML5 từ đâu?</span>
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-600 list-disc list-inside">
              <li>
                <strong>Scratch 3.0:</strong> Xuất file <code className="bg-sky-100 px-1 py-0.5 rounded text-sky-800">.sb3</code> sang HTML độc lập bằng công cụ <em>Turbowarp Packager</em> hoặc <em>HTMLifier</em>.
              </li>
              <li>
                <strong>Wordwall / Genially / Canva:</strong> Tải mã nhúng hoặc trang web đóng gói HTML5 hoàn chỉnh.
              </li>
              <li>
                <strong>Tự viết mã hoặc dùng AI:</strong> Thầy cô có thể nhờ AI tạo mã game HTML/CSS/JS 1 file duy nhất rồi dán thẳng vào ứng dụng.
              </li>
            </ul>
          </div>

          {/* Card 2 */}
          <div className="bg-emerald-50/60 border border-emerald-100 rounded-2xl p-4">
            <h3 className="font-extrabold text-emerald-900 text-sm flex items-center gap-2 mb-2 font-display">
              <Laptop className="w-4 h-4 text-emerald-600" />
              <span>2. Chiếu trên bảng tương tác & máy tính phòng Tin học</span>
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Mỗi trò chơi được tích hợp sẵn nút <strong>Toàn màn hình</strong> và nút đổi <strong>Tỷ lệ 16:9 / 4:3</strong>. Thầy cô chỉ cần bấm <em>Chơi ngay</em> rồi bật chế độ Toàn màn hình để học sinh dễ dàng chạm tay trên màn hình cảm ứng hoặc dùng chuột/bàn phím.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-amber-50/60 border border-amber-100 rounded-2xl p-4">
            <h3 className="font-extrabold text-amber-900 text-sm flex items-center gap-2 mb-2 font-display">
              <Download className="w-4 h-4 text-amber-600" />
              <span>3. Hoạt động ngoại tuyến (Offline) và Sao lưu</span>
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-2">
              Game được lưu trên <strong>kho dữ liệu dùng chung</strong> của website (Netlify), nên thêm game ở máy này là mọi máy khác mở link đều thấy ngay.
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-white p-2.5 rounded-xl border border-amber-200">
                <strong>Tải file .html:</strong> Tải từng game về máy tính để mở trực tiếp không cần mạng.
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-amber-200">
                <strong>Xuất JSON:</strong> Sao lưu toàn bộ kho game ra 1 file để copy sang máy tính khác của trường.
              </div>
            </div>
          </div>

          {/* Card 4 */}
          <div className="bg-purple-50/60 border border-purple-100 rounded-2xl p-4">
            <h3 className="font-extrabold text-purple-900 text-sm flex items-center gap-2 mb-2 font-display">
              <ShieldCheck className="w-4 h-4 text-purple-600" />
              <span>4. An toàn & Bảo mật cho học sinh</span>
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Các game chạy trong thẻ <code>&lt;iframe sandbox="..."&gt;</code> độc lập, đảm bảo mã nguồn trò chơi không thể can thiệp hoặc gây lỗi cho hệ thống chính, tạo môi trường học tập hoàn toàn lành mạnh cho trẻ nhỏ.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-sky-500 hover:bg-sky-600 text-white rounded-xl font-bold text-xs sm:text-sm shadow-xs transition-colors cursor-pointer flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Đã hiểu</span>
          </button>
        </div>
      </div>
    </div>
  );
};
