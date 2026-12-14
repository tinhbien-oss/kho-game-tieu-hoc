import React, { useState } from 'react';
import { X, Cloud, RefreshCw, CheckCircle2, AlertTriangle, GitBranch, Laptop } from 'lucide-react';
import { apiService } from '../services/api';

interface NetlifyModalProps {
  isOpen: boolean;
  onClose: () => void;
  totalGames: number;
}

export const NetlifyModal: React.FC<NetlifyModalProps> = ({ isOpen, onClose, totalGames }) => {
  const [isChecking, setIsChecking] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; count: number; message: string } | null>(null);

  if (!isOpen) return null;

  const handleCheck = async () => {
    setIsChecking(true);
    setResult(await apiService.checkBackend());
    setIsChecking(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-600 flex items-center justify-center">
              <Cloud className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 font-display">Đồng bộ kho game</h3>
              <p className="text-xs text-slate-500">Hiện có {totalGames} trò chơi trên màn hình này</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="rounded-2xl bg-teal-50 border border-teal-100 p-4 text-sm text-teal-900 leading-relaxed mb-4">
          Game thêm, sửa, xóa hoặc nhập từ file sao lưu sẽ được lưu thẳng lên kho dùng chung của website.
          <strong> Không cần xuất file hay commit lại</strong>: mở link ở máy khác là thấy ngay.
        </div>

        <button
          onClick={handleCheck}
          disabled={isChecking}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm disabled:opacity-60 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${isChecking ? 'animate-spin' : ''}`} />
          {isChecking ? 'Đang kiểm tra...' : 'Kiểm tra kết nối kho dùng chung'}
        </button>

        {result && (
          <div className={`mt-3 flex items-start gap-2 rounded-2xl p-3 text-sm ${result.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>
            {result.ok ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertTriangle className="w-5 h-5 shrink-0" />}
            <span>
              {result.ok ? `${result.message} Kho đang có ${result.count} trò chơi.` : result.message}
            </span>
          </div>
        )}

        <div className="mt-5 space-y-3 text-sm text-slate-600">
          <h4 className="font-bold text-slate-800 flex items-center gap-2"><GitBranch className="w-4 h-4" /> Triển khai lần đầu (chỉ làm 1 lần)</h4>
          <ol className="list-decimal pl-5 space-y-1.5 leading-relaxed">
            <li>Đưa toàn bộ thư mục dự án lên một repository GitHub (gồm cả thư mục <code className="bg-slate-100 px-1 rounded">netlify/functions</code>).</li>
            <li>Trên Netlify chọn <em>Add new site → Import from Git</em> và chọn repository đó.</li>
            <li>Giữ nguyên cấu hình tự nhận từ <code className="bg-slate-100 px-1 rounded">netlify.toml</code>, bấm Deploy.</li>
          </ol>
          <p className="text-xs text-amber-700 bg-amber-50 rounded-xl p-3 leading-relaxed">
            Lưu ý: kéo-thả riêng thư mục <code>dist</code> lên Netlify sẽ <strong>không</strong> có kho dùng chung, game khi đó chỉ nằm trên từng máy.
          </p>
          <h4 className="font-bold text-slate-800 flex items-center gap-2 pt-1"><Laptop className="w-4 h-4" /> Dùng ở máy khác</h4>
          <p className="leading-relaxed">
            Mở link Netlify, bấm mở khóa Chế độ Giáo viên và nhập mã PIN (mặc định 1234, nên đổi ngay). Học sinh mở link sẽ vào Chế độ Học sinh.
          </p>
        </div>
      </div>
    </div>
  );
};
