import React from 'react';
import { Gamepad2, Plus, Sparkles, HelpCircle, HardDriveDownload, HardDriveUpload, RefreshCw, Share2, Lock, KeyRound, Eye, Users, Flame, Laptop, Cloud } from 'lucide-react';

interface HeaderProps {
  isStudentMode: boolean;
  isLabMode?: boolean;
  onOpenAddModal: () => void;
  onOpenAiModal: () => void;
  onOpenGuideModal: () => void;
  onOpenShareModal: () => void;
  onOpenLabModal: () => void;
  onOpenNetlifyModal: () => void;
  onSwitchToTeacherMode: () => void;
  onSwitchToStudentMode: () => void;
  onChangePin: () => void;
  onExportData: () => void;
  onImportData: () => void;
  onResetData: () => void;
  totalGames: number;
  totalPlays: number;
  totalVisits: number;
}

export const Header: React.FC<HeaderProps> = ({
  isStudentMode,
  isLabMode = false,
  onOpenAddModal,
  onOpenAiModal,
  onOpenGuideModal,
  onOpenShareModal,
  onOpenLabModal,
  onOpenNetlifyModal,
  onSwitchToTeacherMode,
  onSwitchToStudentMode,
  onChangePin,
  onExportData,
  onImportData,
  onResetData,
  totalGames,
  totalPlays,
  totalVisits
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-sky-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-3">
          {/* Brand Zone */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-500 to-cyan-400 flex items-center justify-center text-white shadow-md shadow-sky-500/20 transform hover:rotate-6 transition-transform">
              <Gamepad2 className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight font-display">
                  Kho Game Học Tập
                </h1>
                <span className={`px-2 py-0.5 text-xs font-bold rounded-md ${
                  isLabMode
                    ? 'bg-indigo-100 text-indigo-800'
                    : isStudentMode
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-sky-100 text-sky-800'
                }`}>
                  {isLabMode ? '🖥️ Phòng Tin Học' : isStudentMode ? 'Học Sinh' : 'Giáo Viên'}
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                {isLabMode
                  ? 'Giao diện phòng máy tính độc lập · Khóa an toàn học sinh'
                  : isStudentMode
                  ? 'Giao diện an toàn dành riêng cho học sinh trải nghiệm'
                  : 'Hệ thống dùng chung dữ liệu trực tuyến cho lớp học'}
              </p>
            </div>
          </div>

          {/* Quick Metrics: Total Games, Total Plays, Total Visits */}
          <div className="hidden lg:flex items-center gap-5 text-sm text-slate-600 bg-slate-50/80 px-4 py-2 rounded-2xl border border-slate-100">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-slate-900 tabular-nums">{totalGames}</span>
              <span className="text-slate-500 text-xs">trò chơi</span>
            </div>

            <span className="text-slate-300">·</span>

            {/* Total Visits counter */}
            <div className="flex items-center gap-1.5" title="Tổng lượt học sinh và thầy cô truy cập kho game">
              <Users className="w-4 h-4 text-sky-500" />
              <span className="font-extrabold text-sky-700 tabular-nums">
                {totalVisits.toLocaleString('vi-VN')}
              </span>
              <span className="text-slate-500 text-xs">lượt truy cập</span>
            </div>

            <span className="text-slate-300">·</span>

            {/* Total Plays counter */}
            <div className="flex items-center gap-1.5" title="Tổng số lần người chơi bấm Chơi ngay">
              <Flame className="w-4 h-4 text-amber-500" />
              <span className="font-extrabold text-amber-600 tabular-nums">
                {totalPlays.toLocaleString('vi-VN')}
              </span>
              <span className="text-slate-500 text-xs">lượt chơi</span>
            </div>
          </div>

          {/* Action Zone */}
          <div className="flex items-center gap-2">
            {/* Lab Mode: Strict student interface, no teacher buttons */}
            {isLabMode ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500 hidden sm:inline">
                  Tiết học phòng máy tính
                </span>
                <button
                  onClick={onOpenShareModal}
                  title="Chia sẻ link"
                  className="p-2 sm:px-3 sm:py-2 bg-sky-50 text-sky-700 hover:bg-sky-100 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Share2 className="w-4 h-4 text-sky-600" />
                  <span className="hidden md:inline">Chia sẻ</span>
                </button>
              </div>
            ) : isStudentMode ? (
              /* Student Mode: Teacher Lock button */
              <>
                <button
                  onClick={onOpenShareModal}
                  title="Chia sẻ link & mã QR cho lớp học"
                  className="px-3.5 py-2 sm:px-4 sm:py-2.5 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200/80 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Share2 className="w-4 h-4 text-sky-600" />
                  <span className="hidden sm:inline">Chia sẻ Link</span>
                  <span className="sm:hidden">Chia sẻ</span>
                </button>

                <button
                  onClick={onSwitchToTeacherMode}
                  title="Dành cho Giáo viên quản trị"
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5 text-slate-500" />
                  <span>Thầy Cô</span>
                </button>
              </>
            ) : (
              /* Teacher Mode: Full capabilities + Dedicated Computer Lab Button */
              <>
                {/* Computer Lab Link Export Button */}
                <button
                  onClick={onOpenLabModal}
                  title="Xuất đường link độc lập cho phòng máy tính học sinh"
                  className="px-3.5 py-2 sm:px-4 sm:py-2.5 bg-gradient-to-r from-indigo-500 to-sky-600 hover:from-indigo-600 hover:to-sky-700 text-white rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-1.5 shadow-sm shadow-indigo-500/20 active:translate-y-0.5 transition-all cursor-pointer"
                >
                  <Laptop className="w-4 h-4 text-white" />
                  <span className="hidden sm:inline">Link Phòng Máy</span>
                  <span className="sm:hidden">Phòng Máy</span>
                </button>

                {/* Netlify CI/CD Export Button */}
                <button
                  onClick={onOpenNetlifyModal}
                  title="Kiểm tra đồng bộ kho game dùng chung"
                  className="px-3 py-2 sm:px-3.5 sm:py-2.5 bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200/80 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Cloud className="w-4 h-4 text-teal-600" />
                  <span className="hidden lg:inline">Đồng bộ</span>
                </button>

                {/* Share Button */}
                <button
                  onClick={onOpenShareModal}
                  title="Chia sẻ link & mã QR cho lớp học"
                  className="px-3 py-2 sm:px-3.5 sm:py-2.5 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200/80 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Share2 className="w-4 h-4 text-sky-600" />
                  <span className="hidden md:inline">Chia sẻ</span>
                </button>

                {/* Switch to preview student mode */}
                <button
                  onClick={onSwitchToStudentMode}
                  title="Chuyển sang xem thử Chế độ Học sinh"
                  className="hidden md:flex p-2 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition-colors items-center gap-1.5 text-xs font-medium cursor-pointer"
                >
                  <Eye className="w-4 h-4 text-emerald-600" />
                  <span>Học sinh</span>
                </button>

                {/* Instructions Guide */}
                <button
                  onClick={onOpenGuideModal}
                  title="Hướng dẫn sử dụng cho giáo viên"
                  className="hidden md:flex p-2 text-slate-600 hover:text-sky-600 hover:bg-sky-50 rounded-xl transition-colors items-center gap-1.5 text-xs font-medium cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4 text-sky-500" />
                  <span>Hướng dẫn</span>
                </button>

                {/* Data & PIN Menu */}
                <div className="relative group hidden sm:block">
                  <button
                    title="Cài đặt & Dữ liệu"
                    className="p-2 text-slate-600 hover:text-sky-600 hover:bg-sky-50 rounded-xl transition-colors flex items-center gap-1 text-xs font-medium cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>Dữ liệu</span>
                  </button>
                  <div className="absolute right-0 top-full mt-1 w-56 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 hidden group-hover:block transition-all z-40">
                    <button
                      onClick={onOpenNetlifyModal}
                      className="w-full px-3 py-2 text-left text-xs text-teal-700 hover:bg-teal-50 flex items-center gap-2 cursor-pointer font-bold"
                    >
                      <Cloud className="w-4 h-4 text-teal-600" />
                      <span>Đồng bộ kho game</span>
                    </button>
                    <div className="border-t border-slate-100 my-1" />
                    <button
                      onClick={onChangePin}
                      className="w-full px-3 py-2 text-left text-xs text-slate-700 hover:bg-sky-50 flex items-center gap-2 cursor-pointer"
                    >
                      <KeyRound className="w-4 h-4 text-slate-600" />
                      <span>Đổi mã PIN giáo viên</span>
                    </button>
                    <div className="border-t border-slate-100 my-1" />
                    <button
                      onClick={onExportData}
                      className="w-full px-3 py-2 text-left text-xs text-slate-700 hover:bg-sky-50 flex items-center gap-2 cursor-pointer"
                    >
                      <HardDriveDownload className="w-4 h-4 text-sky-600" />
                      <span>Xuất bản sao lưu (JSON)</span>
                    </button>
                    <button
                      onClick={onImportData}
                      className="w-full px-3 py-2 text-left text-xs text-slate-700 hover:bg-sky-50 flex items-center gap-2 cursor-pointer"
                    >
                      <HardDriveUpload className="w-4 h-4 text-emerald-600" />
                      <span>Nhập dữ liệu sao lưu</span>
                    </button>
                    <div className="border-t border-slate-100 my-1" />
                    <button
                      onClick={onResetData}
                      className="w-full px-3 py-2 text-left text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4 text-rose-500" />
                      <span>Khôi phục 4 game mẫu</span>
                    </button>
                  </div>
                </div>

                {/* AI Create Game Button */}
                <button
                  onClick={onOpenAiModal}
                  className="px-4 py-2 sm:px-5 sm:py-2.5 bg-gradient-to-r from-violet-500 to-fuchsia-600 hover:from-violet-600 hover:to-fuchsia-700 text-white rounded-xl font-bold text-xs sm:text-sm shadow-md shadow-violet-500/25 active:translate-y-0.5 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span className="whitespace-nowrap">Tạo bằng AI</span>
                </button>

                {/* Add Game Button */}
                <button
                  onClick={onOpenAddModal}
                  className="px-4 py-2 sm:px-5 sm:py-2.5 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white rounded-xl font-bold text-xs sm:text-sm shadow-md shadow-sky-500/25 active:translate-y-0.5 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span className="whitespace-nowrap">Thêm Game</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
