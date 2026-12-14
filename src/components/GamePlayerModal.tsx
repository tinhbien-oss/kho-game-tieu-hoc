import React, { useState, useEffect, useRef, useTransition } from 'react';
import { Maximize2, Minimize2, RotateCcw, X, Download, HelpCircle, Sparkles, Monitor, Tablet, Smartphone, ChevronDown, ChevronUp, Share2 } from 'lucide-react';
import { GameItem } from '../types/game';
import { getSubjectTheme } from './GameCard';

interface GamePlayerModalProps {
  game: GameItem | null;
  onClose: () => void;
  onDownloadHtml: (game: GameItem) => void;
  onShareGame?: (game: GameItem) => void;
  // false (học sinh): ẩn nút tải về và chặn lưu trang / xem nguồn trong khung chơi
  canDownload?: boolean;
}

type AspectRatioMode = '16-9' | '4-3' | 'fit';

export const GamePlayerModal: React.FC<GamePlayerModalProps> = ({
  game,
  onClose,
  onDownloadHtml,
  onShareGame,
  canDownload = false,
}) => {
  const [blobUrl, setBlobUrl] = useState<string>('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<AspectRatioMode>('16-9');
  const [showInstructions, setShowInstructions] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [, startTransition] = useTransition();

  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Generate Blob URL for iframe isolation
  useEffect(() => {
    if (!game) return;

    let url = '';
    try {
      const blob = new Blob([game.htmlCode], { type: 'text/html;charset=utf-8' });
      url = URL.createObjectURL(blob);
      setBlobUrl(url);
    } catch {
      // fallback handled via srcdoc if needed
    }

    return () => {
      if (url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [game, reloadKey]);

  // Handle Fullscreen events
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Keyboard shortcut: Escape to exit fullscreen or close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.fullscreenElement) {
          document.exitFullscreen();
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!game) return null;

  const theme = getSubjectTheme(game.subject);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        if (containerRef.current) {
          await containerRef.current.requestFullscreen();
        }
      } else {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.warn('Fullscreen error:', err);
    }
  };

  const handleReload = () => {
    startTransition(() => {
      setReloadKey((prev) => prev + 1);
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      {/* Modal Container */}
      <div
        ref={containerRef}
        className={`bg-slate-900 text-white rounded-2xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden w-full transition-all duration-300 ${
          isFullscreen
            ? 'h-screen w-screen rounded-none p-0'
            : 'max-w-6xl max-h-[96vh]'
        }`}
      >
        {/* Top Control Bar */}
        <div className="bg-slate-800/90 border-b border-slate-700/80 px-4 py-3 flex items-center justify-between gap-3 shrink-0">
          {/* Game Title & Badges */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-slate-700 flex items-center justify-center shrink-0">
              {theme.icon}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-extrabold text-white text-base sm:text-lg truncate font-display">
                  {game.title}
                </h2>
                <span className={`hidden sm:inline-block px-2 py-0.5 rounded-md text-xs font-bold ${theme.badgeBg}`}>
                  {game.subject}
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-md text-xs font-bold bg-slate-700 text-slate-200">
                  {game.grade}
                </span>
              </div>
              <p className="text-xs text-slate-400 truncate hidden md:block">
                {game.author ? `Biên soạn: ${game.author}` : 'Trò chơi tương tác HTML5'}
              </p>
            </div>
          </div>

          {/* Player Toolbar Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Aspect Ratio Switcher (only when not in native fullscreen) */}
            {!isFullscreen && (
              <div className="hidden lg:flex items-center bg-slate-700/80 p-0.5 rounded-xl text-xs font-medium">
                <button
                  onClick={() => setAspectRatio('16-9')}
                  title="Tỷ lệ 16:9 (Màn ảnh rộng máy chiếu)"
                  className={`px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-all ${
                    aspectRatio === '16-9' ? 'bg-sky-500 text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>16:9</span>
                </button>
                <button
                  onClick={() => setAspectRatio('4-3')}
                  title="Tỷ lệ 4:3 (Màn hình vuông máy tính trường học)"
                  className={`px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-all ${
                    aspectRatio === '4-3' ? 'bg-sky-500 text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Tablet className="w-3.5 h-3.5" />
                  <span>4:3</span>
                </button>
                <button
                  onClick={() => setAspectRatio('fit')}
                  title="Co giãn tự động toàn bộ chiều cao"
                  className={`px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-all ${
                    aspectRatio === 'fit' ? 'bg-sky-500 text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Tự do</span>
                </button>
              </div>
            )}

            {/* Reload Game */}
            <button
              onClick={handleReload}
              title="Tải lại trò chơi (Làm mới ván chơi)"
              className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 active:bg-slate-500 text-slate-200 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Chơi lại</span>
            </button>

            {/* Instructions toggle */}
            <button
              onClick={() => setShowInstructions(!showInstructions)}
              title="Xem hướng dẫn cách chơi"
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                showInstructions
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cách chơi</span>
            </button>

            {/* Download game file (chỉ giáo viên) */}
            {canDownload && (
            <button
              onClick={() => onDownloadHtml(game)}
              title="Tải file HTML về máy (Có thể chơi offline không cần mạng)"
              className="p-2 sm:px-3 sm:py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden md:inline">Tải về</span>
            </button>
            )}

            {/* Share game button */}
            {onShareGame && (
              <button
                onClick={() => onShareGame(game)}
                title="Chia sẻ đường link & mã QR game này cho học sinh"
                className="p-2 sm:px-3 sm:py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 text-sky-400" />
                <span className="hidden md:inline">Chia sẻ</span>
              </button>
            )}

            {/* Fullscreen Button */}
            <button
              onClick={toggleFullscreen}
              title={isFullscreen ? 'Thu nhỏ cửa sổ' : 'Phóng toàn màn hình'}
              className="p-2 sm:px-3 sm:py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Thu nhỏ</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Toàn màn hình</span>
                </>
              )}
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              title="Đóng / Trở về kho game"
              className="p-2 bg-rose-600/80 hover:bg-rose-600 text-white rounded-xl transition-all cursor-pointer ml-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Collapsible Instructions Drawer */}
        {showInstructions && (
          <div className="bg-slate-800 border-b border-slate-700 px-6 py-3.5 text-xs sm:text-sm text-slate-300 animate-in slide-in-from-top-2">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h4 className="font-bold text-amber-300 flex items-center gap-1.5 mb-1 text-sm">
                  <Sparkles className="w-4 h-4" />
                  <span>Hướng dẫn cách chơi:</span>
                </h4>
                <p className="whitespace-pre-line leading-relaxed text-slate-200">
                  {game.instructions || game.description || 'Học sinh làm theo các chỉ dẫn xuất hiện trên màn hình trò chơi.'}
                </p>
              </div>
              <button
                onClick={() => setShowInstructions(false)}
                className="text-slate-400 hover:text-white"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Game Stage / iframe Box */}
        <div className="flex-1 bg-black/90 flex items-center justify-center p-0 relative overflow-hidden">
          <div
            className={`w-full h-full flex items-center justify-center transition-all duration-300 ${
              isFullscreen
                ? 'w-full h-full'
                : aspectRatio === '16-9'
                ? 'aspect-video max-h-[78vh]'
                : aspectRatio === '4-3'
                ? 'aspect-4/3 max-h-[78vh]'
                : 'h-[75vh]'
            }`}
          >
            <iframe
              ref={iframeRef}
              key={reloadKey}
              src={blobUrl || undefined}
              srcDoc={!blobUrl ? game.htmlCode : undefined}
              title={game.title}
              sandbox="allow-scripts allow-same-origin allow-forms allow-modals"
              allow="autoplay; fullscreen"
              onLoad={() => {
                if (canDownload) return;
                // Chặn chuột phải, Ctrl+S / Ctrl+U / Ctrl+P trong khung chơi (chỉ có tác dụng với học sinh phổ thông)
                try {
                  const doc = iframeRef.current?.contentDocument;
                  doc?.addEventListener('contextmenu', (e) => e.preventDefault());
                  doc?.addEventListener('keydown', (e) => {
                    if ((e.ctrlKey || e.metaKey) && ['s', 'u', 'p'].includes(e.key.toLowerCase())) e.preventDefault();
                  });
                } catch { /* ignore */ }
              }}
              className="w-full h-full border-0 bg-white"
            />
          </div>
        </div>

        {/* Bottom Status Hint (Only when not in full fullscreen) */}
        {!isFullscreen && (
          <div className="bg-slate-800/80 px-4 py-2 border-t border-slate-700/60 flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
              <span>Chế độ an toàn HTML5 Sandbox đã bật</span>
            </div>
            <div>
              <span>Nhấn phím <kbd className="px-1.5 py-0.5 bg-slate-700 text-slate-200 rounded text-[10px]">Esc</kbd> để thoát</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
