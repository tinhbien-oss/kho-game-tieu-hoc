import React, { useState } from 'react';
import { Play, Heart, MoreVertical, Edit3, Download, Trash2, Copy, Sparkles, Calculator, BookOpen, Laptop, Trees, Languages, Palette, User, Share2, Flame } from 'lucide-react';
import { GameItem, SubjectType } from '../types/game';

interface GameCardProps {
  game: GameItem;
  isStudentMode?: boolean;
  onPlay: (game: GameItem) => void;
  onEdit: (game: GameItem) => void;
  onDelete: (game: GameItem) => void;
  onDuplicate: (game: GameItem) => void;
  onToggleFavorite: (id: string) => void;
  onDownloadHtml: (game: GameItem) => void;
  onShareGame: (game: GameItem) => void;
}

export const getSubjectTheme = (subject: SubjectType) => {
  switch (subject) {
    case 'Toán':
      return {
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        text: 'text-blue-700',
        accent: 'from-blue-500 to-cyan-500',
        icon: <Calculator className="w-5 h-5 text-blue-600" />,
        badgeBg: 'bg-blue-100 text-blue-800'
      };
    case 'Tiếng Việt':
      return {
        bg: 'bg-rose-50',
        border: 'border-rose-200',
        text: 'text-rose-700',
        accent: 'from-rose-500 to-pink-500',
        icon: <BookOpen className="w-5 h-5 text-rose-600" />,
        badgeBg: 'bg-rose-100 text-rose-800'
      };
    case 'Tin học':
      return {
        bg: 'bg-indigo-50',
        border: 'border-indigo-200',
        text: 'text-indigo-700',
        accent: 'from-indigo-500 to-violet-500',
        icon: <Laptop className="w-5 h-5 text-indigo-600" />,
        badgeBg: 'bg-indigo-100 text-indigo-800'
      };
    case 'Tự nhiên & Xã hội':
      return {
        bg: 'bg-emerald-50',
        border: 'border-emerald-200',
        text: 'text-emerald-700',
        accent: 'from-emerald-500 to-teal-500',
        icon: <Trees className="w-5 h-5 text-emerald-600" />,
        badgeBg: 'bg-emerald-100 text-emerald-800'
      };
    case 'Tiếng Anh':
      return {
        bg: 'bg-amber-50',
        border: 'border-amber-200',
        text: 'text-amber-700',
        accent: 'from-amber-500 to-orange-500',
        icon: <Languages className="w-5 h-5 text-amber-600" />,
        badgeBg: 'bg-amber-100 text-amber-800'
      };
    default:
      return {
        bg: 'bg-purple-50',
        border: 'border-purple-200',
        text: 'text-purple-700',
        accent: 'from-purple-500 to-pink-500',
        icon: <Palette className="w-5 h-5 text-purple-600" />,
        badgeBg: 'bg-purple-100 text-purple-800'
      };
  }
};

export const GameCard: React.FC<GameCardProps> = ({
  game,
  isStudentMode = false,
  onPlay,
  onEdit,
  onDelete,
  onDuplicate,
  onToggleFavorite,
  onDownloadHtml,
  onShareGame
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showPlusOne, setShowPlusOne] = useState(false);
  const [isPulsing, setIsPulsing] = useState(false);

  const theme = getSubjectTheme(game.subject);
  const isHot = (game.playCount || 0) >= 100;

  const handlePlayClick = () => {
    // Show +1 floating animation
    setShowPlusOne(true);
    setIsPulsing(true);
    setTimeout(() => setShowPlusOne(false), 1200);
    setTimeout(() => setIsPulsing(false), 600);

    // Call parent handler
    onPlay(game);
  };

  return (
    <div className="bg-white rounded-2xl border border-sky-100/80 hover:border-sky-300 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between overflow-hidden group relative">
      {/* Card Header & Thumbnail Banner */}
      <div className={`p-4 relative bg-gradient-to-br ${theme.bg} border-b ${theme.border}/60`}>
        {/* Top Badges & Actions */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5 text-xs font-bold">
            <span className={`px-2.5 py-1 rounded-lg ${theme.badgeBg}`}>
              {game.subject}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-white/90 text-slate-700 border border-slate-200/60 shadow-2xs">
              {game.grade}
            </span>
            {isHot && (
              <span className="px-2 py-0.5 rounded-lg bg-amber-500 text-white font-extrabold flex items-center gap-1 text-[11px] shadow-xs">
                <Flame className="w-3 h-3 fill-white" />
                <span>Hot</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 relative">
            {/* Share specific game button */}
            <button
              onClick={() => onShareGame(game)}
              className="p-1.5 rounded-full hover:bg-white/80 text-slate-400 hover:text-sky-600 transition-colors cursor-pointer"
              title="Chia sẻ trò chơi này (Link & QR)"
            >
              <Share2 className="w-4 h-4" />
            </button>

            {/* Favorite button */}
            <button
              onClick={() => onToggleFavorite(game.id)}
              className="p-1.5 rounded-full hover:bg-white/80 text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
              title={game.isFavorite ? 'Bỏ yêu thích' : 'Yêu thích'}
            >
              <Heart
                className={`w-4 h-4 transition-transform active:scale-125 ${
                  game.isFavorite ? 'fill-rose-500 text-rose-500' : ''
                }`}
              />
            </button>

            {/* Teacher-only Options Menu */}
            {!isStudentMode && (
              <>
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="p-1.5 rounded-full hover:bg-white/80 text-slate-500 transition-colors cursor-pointer"
                  title="Tùy chọn quản trị"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>

                {showMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-20"
                      onClick={() => setShowMenu(false)}
                    />
                    <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 z-30 animate-in fade-in zoom-in-95">
                      <button
                        onClick={() => {
                          setShowMenu(false);
                          onEdit(game);
                        }}
                        className="w-full px-3 py-2 text-left text-xs text-slate-700 hover:bg-sky-50 flex items-center gap-2 font-medium"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-sky-600" />
                        <span>Chỉnh sửa game</span>
                      </button>
                      <button
                        onClick={() => {
                          setShowMenu(false);
                          onDownloadHtml(game);
                        }}
                        className="w-full px-3 py-2 text-left text-xs text-slate-700 hover:bg-sky-50 flex items-center gap-2 font-medium"
                      >
                        <Download className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Tải file .html về</span>
                      </button>
                      <button
                        onClick={() => {
                          setShowMenu(false);
                          onDuplicate(game);
                        }}
                        className="w-full px-3 py-2 text-left text-xs text-slate-700 hover:bg-sky-50 flex items-center gap-2 font-medium"
                      >
                        <Copy className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Nhân bản trò chơi</span>
                      </button>
                      <div className="border-t border-slate-100 my-1" />
                      <button
                        onClick={() => {
                          setShowMenu(false);
                          onDelete(game);
                        }}
                        className="w-full px-3 py-2 text-left text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 font-medium"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                        <span>Xóa khỏi kho</span>
                      </button>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>

        {/* Thumbnail Illustration / Icon */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-white shadow-xs border border-white flex items-center justify-center shrink-0">
            {theme.icon}
          </div>
          <div className="min-w-0">
            <h3 className="font-extrabold text-slate-900 text-base leading-snug line-clamp-1 group-hover:text-sky-600 transition-colors">
              {game.title}
            </h3>
            {game.author && (
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                <User className="w-3 h-3 shrink-0" />
                <span className="truncate">{game.author}</span>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Card Content & Description */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
          {game.description || 'Trò chơi học tập tương tác thú vị dành cho học sinh tiểu học.'}
        </p>

        {/* Bottom Bar: Plays counter & Play button */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-3 relative">
          {/* Prominent Play Count Badge */}
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all duration-300 ${
              isPulsing
                ? 'bg-amber-100 text-amber-900 scale-110 shadow-xs'
                : 'bg-slate-100/80 text-slate-700'
            }`}
          >
            <Sparkles className={`w-3.5 h-3.5 ${isHot ? 'text-amber-500' : 'text-sky-500'}`} />
            <span className="font-extrabold text-xs tabular-nums">
              {(game.playCount || 0).toLocaleString('vi-VN')}
            </span>
            <span className="text-[11px] font-medium text-slate-500">lượt chơi</span>
          </div>

          {/* Play Button & Floating +1 Badge */}
          <div className="relative">
            {/* +1 Floating Particle Animation */}
            {showPlusOne && (
              <div className="absolute -top-7 right-2 pointer-events-none z-30 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <span className="bg-amber-500 text-white font-extrabold text-xs px-2 py-0.5 rounded-full shadow-md whitespace-nowrap flex items-center gap-1">
                  <span>+1</span>
                  <span>⭐</span>
                </span>
              </div>
            )}

            <button
              onClick={handlePlayClick}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r ${theme.accent} hover:opacity-95 shadow-sm active:translate-y-0.5 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer shrink-0`}
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Chơi ngay</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
