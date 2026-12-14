import React, { useState, useEffect, useMemo, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, Gamepad2, Plus, Heart, Trophy, BookOpen, Smile, RotateCcw, SearchX, Share2, ShieldCheck, Lock, Unlock, Eye, Users, Flame, Laptop, Cloud } from 'lucide-react';
import { GameItem, SubjectType, GradeType, SortOption, FilterState } from './types/game';
import { apiService, teacherSession } from './services/api';
import { DEFAULT_PIN } from './services/pinRules';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';
import { GameCard } from './components/GameCard';
import { GamePlayerModal } from './components/GamePlayerModal';
import { GameEditorModal } from './components/GameEditorModal';
import { AiGameModal, AiGameDraft } from './components/AiGameModal';
import { ConfirmModal } from './components/ConfirmModal';
import { InstructionsModal } from './components/InstructionsModal';
import { ShareModal } from './components/ShareModal';
import { PinModal } from './components/PinModal';
import { LabExportModal } from './components/LabExportModal';
import { NetlifyModal } from './components/NetlifyModal';

export default function App() {
  const [games, setGames] = useState<GameItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalVisits, setTotalVisits] = useState<number>(1420);
  const [totalPlays, setTotalPlays] = useState<number>(599);

  // Check URL query parameters for strict computer lab mode & student mode
  const isLabMode = useMemo(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('env') === 'lab';
    }
    return false;
  }, []);

  // Mode: Student vs Teacher
  const [isStudentMode, setIsStudentMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('env') === 'lab') return true; // Strictly lock to student mode in lab
      if (params.get('mode') === 'student') return true;
      // Chế độ Giáo viên chỉ mở khi đã nhập đúng PIN trong phiên làm việc này
      if (!teacherSession.get()) return true;
    }
    return false;
  });

  // Modals state
  const [activeGame, setActiveGame] = useState<GameItem | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [gameToEdit, setGameToEdit] = useState<GameItem | null>(null);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [gameDraft, setGameDraft] = useState<AiGameDraft | null>(null);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  // Share, Lab export & PIN modals
  const [shareTargetGame, setShareTargetGame] = useState<GameItem | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isLabModalOpen, setIsLabModalOpen] = useState(false);
  const [isNetlifyModalOpen, setIsNetlifyModalOpen] = useState(false);
  const [pinModalState, setPinModalState] = useState<{
    isOpen: boolean;
    mode: 'unlock' | 'change';
    forced?: boolean;
  }>({
    isOpen: false,
    mode: 'unlock'
  });

  // Confirm dialog state
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    isDestructive?: boolean;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {}
  });

  // Toast notification
  const [toast, setToast] = useState<{ message: string; type?: 'success' | 'info' | 'error' } | null>(null);

  // Filter & Search state (pre-populate subject if passed in URL)
  const [filterState, setFilterState] = useState<FilterState>(() => {
    let presetSubject: SubjectType | 'Tất cả' = 'Tất cả';
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const sub = params.get('subject') as SubjectType;
      if (sub && ['Toán', 'Tiếng Việt', 'Tin học', 'Tự nhiên & Xã hội', 'Tiếng Anh', 'Kỹ năng sống'].includes(sub)) {
        presetSubject = sub;
      }
    }
    return {
      searchQuery: '',
      selectedSubject: presetSubject,
      selectedGrade: 'Tất cả',
      onlyFavorites: false,
      sortBy: 'newest'
    };
  });

  const importFileInputRef = useRef<HTMLInputElement>(null);

  // Gói thao tác ghi lên kho dùng chung: báo lỗi rõ ràng, hết phiên PIN thì hỏi lại
  const runWrite = async <T,>(action: () => Promise<T>): Promise<T | undefined> => {
    try {
      return await action();
    } catch (e: any) {
      if (e?.status === 401) {
        setIsStudentMode(true);
        setPinModalState({ isOpen: true, mode: 'unlock' });
        showToast('Phiên giáo viên đã hết hạn, vui lòng nhập lại mã PIN', 'error');
      } else {
        showToast(e?.message || 'Không thể lưu lên kho dùng chung', 'error');
      }
      return undefined;
    }
  };

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Load games & record visit on initial page load
  const loadData = async () => {
    setIsLoading(true);
    try {
      // 1. Record page visit and get global stats
      const stats = await apiService.recordVisit();
      if (stats.totalVisits) setTotalVisits(stats.totalVisits);
      if (stats.totalPlays) setTotalPlays(stats.totalPlays);

      // 2. Fetch all games from shared server database
      const data = await apiService.getGames();
      setGames(data);
      if (apiService.lastSource !== 'server') {
        showToast('⚠️ Đang xem bản lưu tạm trên máy này, chưa kết nối được kho dùng chung', 'error');
      }

      // Calculate initial sum of game plays if needed
      const sumPlays = data.reduce((acc, curr) => acc + (curr.playCount || 0), 0);
      if (sumPlays > (stats.totalPlays || 0)) {
        setTotalPlays(sumPlays);
      }

      // 3. Check auto-play query parameter (e.g. ?play=game-id)
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const playId = params.get('play');
        if (playId) {
          const target = data.find((g) => g.id === playId);
          if (target) {
            handlePlayGame(target);
          }
        }
      }
    } catch (e) {
      console.error('Failed to load data', e);
      showToast('Không thể kết nối máy chủ dữ liệu chung', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtered & Sorted Games
  const filteredGames = useMemo(() => {
    return games
      .filter((game) => {
        // Search query
        if (filterState.searchQuery.trim()) {
          const q = filterState.searchQuery.toLowerCase();
          const matchTitle = game.title.toLowerCase().includes(q);
          const matchSubject = game.subject.toLowerCase().includes(q);
          const matchGrade = game.grade.toLowerCase().includes(q);
          const matchAuthor = (game.author || '').toLowerCase().includes(q);
          const matchDesc = (game.description || '').toLowerCase().includes(q);
          if (!matchTitle && !matchSubject && !matchGrade && !matchAuthor && !matchDesc) {
            return false;
          }
        }

        // Subject filter
        if (filterState.selectedSubject !== 'Tất cả') {
          if (game.subject !== filterState.selectedSubject) return false;
        }

        // Grade filter
        if (filterState.selectedGrade !== 'Tất cả') {
          if (game.grade !== filterState.selectedGrade) return false;
        }

        // Favorites filter
        if (filterState.onlyFavorites && !game.isFavorite) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (filterState.sortBy === 'popular') {
          return (b.playCount || 0) - (a.playCount || 0);
        }
        if (filterState.sortBy === 'title-asc') {
          return a.title.localeCompare(b.title, 'vi');
        }
        if (filterState.sortBy === 'title-desc') {
          return b.title.localeCompare(a.title, 'vi');
        }
        // newest
        return (b.createdAt || 0) - (a.createdAt || 0);
      });
  }, [games, filterState]);

  // Handlers
  const handlePlayGame = async (listed: GameItem) => {
    let game = listed;
    if (!game.htmlCode) {
      // Danh sách dành cho học sinh không kèm mã nguồn: tải riêng khi bấm chơi
      try {
        game = { ...listed, ...(await apiService.getGame(listed.id)) };
      } catch (e: any) {
        showToast(e?.message || 'Không mở được trò chơi, hãy kiểm tra mạng', 'error');
        return;
      }
    }
    setActiveGame(game);

    // Optimistically increment play counts
    setGames((prev) =>
      prev.map((g) => (g.id === game.id ? { ...g, playCount: (g.playCount || 0) + 1 } : g))
    );
    setTotalPlays((prev) => prev + 1);

    // Send play record to server
    try {
      const res = await apiService.recordPlay(game.id);
      if (res.playCount) {
        setGames((prev) =>
          prev.map((g) => (g.id === game.id ? { ...g, playCount: res.playCount } : g))
        );
      }
      if (res.totalPlays) {
        setTotalPlays(res.totalPlays);
      }
    } catch (e) {
      console.warn('Could not record play on server', e);
    }
  };

  const handleToggleFavorite = async (id: string) => {
    const isFav = await apiService.toggleFavorite(id);
    setGames((prev) =>
      prev.map((g) => (g.id === id ? { ...g, isFavorite: isFav } : g))
    );
    showToast(isFav ? 'Đã thêm vào mục Yêu thích ❤️' : 'Đã bỏ khỏi mục Yêu thích', 'info');
  };

  const handleSaveGame = async (savedGame: GameItem) => {
    if (gameToEdit) {
      const updated = await runWrite(() => apiService.updateGame(savedGame));
      if (!updated) return;
      setGames((prev) => prev.map((g) => (g.id === updated.id ? updated : g)));
      showToast(`Đã cập nhật trò chơi "${savedGame.title}" thành công!`, 'success');
    } else {
      const created = await runWrite(() => apiService.createGame(savedGame));
      if (!created) return;
      setGames((prev) => [created, ...prev]);
      showToast(`Đã thêm trò chơi "${savedGame.title}" vào kho trực tuyến!`, 'success');
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
    setIsEditorOpen(false);
    setGameToEdit(null);
    setGameDraft(null);
  };

  const handleDeleteGame = (game: GameItem) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Xóa trò chơi khỏi kho trực tuyến?',
      message: `Bạn có chắc chắn muốn xóa trò chơi "${game.title}" khỏi cơ sở dữ liệu chung không? Thao tác này sẽ xóa trò chơi trên tất cả các máy truy cập.`,
      confirmLabel: 'Xóa trò chơi',
      isDestructive: true,
      onConfirm: async () => {
        setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
        const ok = await runWrite(async () => { await apiService.deleteGame(game.id); return true; });
        if (!ok) return;
        setGames((prev) => prev.filter((g) => g.id !== game.id));
        showToast(`Đã xóa trò chơi "${game.title}"`, 'info');
      }
    });
  };

  const handleDuplicateGame = async (game: GameItem) => {
    const duplicated: GameItem = {
      ...game,
      id: 'game-' + Date.now(),
      title: `${game.title} (Bản sao)`,
      playCount: 0,
      isFavorite: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isBuiltIn: false
    };
    const created = await runWrite(() => apiService.createGame(duplicated));
    if (!created) return;
    setGames((prev) => [created, ...prev]);
    showToast(`Đã nhân bản "${duplicated.title}"!`, 'success');
  };

  const handleDownloadHtml = (game: GameItem) => {
    // Học sinh / phòng máy không được tải game về
    if (isStudentMode || isLabMode || !game.htmlCode) {
      showToast('Chỉ giáo viên mới được tải game về máy', 'error');
      return;
    }
    try {
      const blob = new Blob([game.htmlCode], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const safeFilename = game.title.replace(/[\\/:*?"<>|]/g, '_') + '.html';
      a.download = safeFilename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(`Đã tải xuống file "${safeFilename}"!`, 'success');
    } catch (e) {
      console.error(e);
      showToast('Có lỗi khi tải xuống tệp', 'error');
    }
  };

  const handleExportData = () => {
    try {
      const payload = {
        appName: 'Kho Game Học Tập Tiểu Học',
        version: '2.0',
        exportedAt: new Date().toISOString(),
        totalGames: games.length,
        totalVisits,
        totalPlays,
        games
      };
      const jsonText = JSON.stringify(payload, null, 2);
      const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `KhoGameTieuHoc_DongBo_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Đã xuất bản sao lưu kho game trực tuyến thành công!', 'success');
    } catch {
      showToast('Không thể xuất bản sao lưu', 'error');
    }
  };

  const handleImportFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        const incoming: GameItem[] = Array.isArray(parsed) ? parsed : parsed.games;
        if (!Array.isArray(incoming)) {
          showToast('Tệp không đúng định dạng sao lưu', 'error');
          return;
        }
        const updatedList = await runWrite(() => apiService.importGames(incoming));
        if (!updatedList) return;
        setGames(updatedList);
        showToast(`Đã nhập đồng bộ ${incoming.length} trò chơi vào kho trực tuyến!`, 'success');
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.6 }
        });
      } catch (err) {
        showToast('Tệp sao lưu không hợp lệ hoặc bị lỗi!', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetData = () => {
    setConfirmDialog({
      isOpen: true,
      title: 'Khôi phục 4 game mẫu trên toàn hệ thống?',
      message: 'Hệ thống sẽ đồng bộ làm mới kho game về 4 trò chơi HTML5 tiêu chuẩn ban đầu trên máy chủ dùng chung. Bạn có muốn tiếp tục?',
      confirmLabel: 'Khôi phục ngay',
      isDestructive: false,
      onConfirm: async () => {
        setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
        const defaults = await runWrite(() => apiService.resetGames());
        if (!defaults) return;
        setGames(defaults);
        showToast('Đã khôi phục kho game mẫu ban đầu trên máy chủ chung!', 'success');
      }
    });
  };

  const handleSwitchToStudentMode = () => {
    setIsStudentMode(true);
    teacherSession.clear();
    apiService.getGames().then(setGames); // bỏ mã nguồn khỏi bộ nhớ khi chuyển về học sinh
    localStorage.setItem('hub_user_mode', 'student');
    showToast('Đã chuyển sang Chế độ Học sinh an toàn 🎓', 'info');
  };

  const handleSwitchToTeacherMode = () => {
    setPinModalState({
      isOpen: true,
      mode: 'unlock'
    });
  };

  const handleUnlockTeacherSuccess = () => {
    setIsStudentMode(false);
    localStorage.setItem('hub_user_mode', 'teacher');
    apiService.getGames().then(setGames); // giáo viên cần đủ mã nguồn để sửa / tải
    showToast('Đã mở khóa Chế độ Giáo viên thành công! 👩‍🏫', 'success');
    // Đang dùng PIN mặc định: nhắc đổi ngay (mở sau để không bị onClose của modal cũ đóng mất)
    if (teacherSession.get() === DEFAULT_PIN) {
      setTimeout(() => setPinModalState({ isOpen: true, mode: 'change', forced: true }), 300);
    }
  };

  const handleOpenShare = (game?: GameItem) => {
    setShareTargetGame(game || null);
    setIsShareModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-sky-50/50">
      {/* Hidden file input for backup restore */}
      <input
        ref={importFileInputRef}
        type="file"
        accept=".json"
        onChange={handleImportFileSelected}
        className="hidden"
      />

      {/* Global Header with Live Stats & Lab Link button */}
      <Header
        isStudentMode={isStudentMode}
        isLabMode={isLabMode}
        onOpenAddModal={() => {
          setGameToEdit(null);
          setIsEditorOpen(true);
        }}
        onOpenAiModal={() => setIsAiOpen(true)}
        onOpenGuideModal={() => setIsGuideOpen(true)}
        onOpenShareModal={() => handleOpenShare()}
        onOpenLabModal={() => setIsLabModalOpen(true)}
        onOpenNetlifyModal={() => setIsNetlifyModalOpen(true)}
        onSwitchToTeacherMode={handleSwitchToTeacherMode}
        onSwitchToStudentMode={handleSwitchToStudentMode}
        onChangePin={() => setPinModalState({ isOpen: true, mode: 'change', forced: false })}
        onExportData={handleExportData}
        onImportData={() => importFileInputRef.current?.click()}
        onResetData={handleResetData}
        totalGames={games.length}
        totalPlays={totalPlays}
        totalVisits={totalVisits}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Banner Section */}
        {isLabMode ? (
          /* Strict Computer Lab Banner for Students */
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-sky-600 to-teal-500 p-6 sm:p-8 text-white shadow-lg shadow-indigo-500/15">
            <div className="absolute right-0 top-0 bottom-0 opacity-15 pointer-events-none select-none flex items-center pr-6 text-9xl">
              💻🖱️⭐
            </div>
            <div className="relative z-10 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-bold mb-3">
                <Laptop className="w-3.5 h-3.5 text-white" />
                <span>Tiết thực hành phòng máy tính</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display mb-2 leading-tight">
                Chào mừng các em đến với Giờ học Tin Học!
              </h2>
              <p className="text-sm sm:text-base text-sky-100 font-medium leading-relaxed mb-4">
                Hãy chọn trò chơi bài học bên dưới và bấm <strong>&quot;Chơi ngay&quot;</strong> để bắt đầu rèn luyện kỹ năng gõ phím, thao tác chuột và tư duy nhé!
              </p>
              <div className="flex items-center gap-3">
                <div className="px-3.5 py-1.5 bg-white/20 backdrop-blur-xs rounded-xl text-xs font-bold flex items-center gap-2 text-white">
                  <ShieldCheck className="w-4 h-4 text-emerald-300" />
                  <span>Đã bật chế độ an toàn phòng máy</span>
                </div>
              </div>
            </div>
          </section>
        ) : isStudentMode ? (
          /* General Student Friendly Banner */
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-400 via-teal-500 to-sky-600 p-6 sm:p-8 text-white shadow-lg shadow-teal-500/15">
            <div className="absolute right-0 top-0 bottom-0 opacity-15 pointer-events-none select-none flex items-center pr-6 text-9xl">
              🌟🐰🚀
            </div>
            <div className="relative z-10 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-bold mb-3">
                <ShieldCheck className="w-3.5 h-3.5 text-white" />
                <span>Không gian học tập an toàn cho bé</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display mb-2 leading-tight">
                Chào mừng các em đến với Kho Game Học Tập!
              </h2>
              <p className="text-sm sm:text-base text-teal-50 font-medium leading-relaxed mb-4">
                Hãy chọn môn học và khối lớp bên dưới, sau đó bấm <strong>&quot;Chơi ngay&quot;</strong> để vừa học vừa chơi thật vui nhé!
              </p>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleOpenShare()}
                  className="px-4 py-2 bg-white text-teal-800 hover:bg-teal-50 rounded-xl text-xs sm:text-sm font-bold shadow-xs transition-all cursor-pointer flex items-center gap-2"
                >
                  <Share2 className="w-4 h-4 text-teal-600" />
                  <span>Chia sẻ cho bạn bè cùng chơi</span>
                </button>
              </div>
            </div>
          </section>
        ) : (
          /* Teacher Administration Banner */
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 p-6 sm:p-8 text-white shadow-lg shadow-sky-500/15">
            <div className="absolute right-0 top-0 bottom-0 opacity-15 pointer-events-none select-none flex items-center pr-6 text-9xl">
              🎮📚⭐
            </div>
            <div className="relative z-10 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-bold mb-3">
                <Users className="w-3.5 h-3.5 text-amber-300" />
                <span>Dùng chung cơ sở dữ liệu trực tuyến</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display mb-2 leading-tight">
                Kho Game Học Tập Tiểu Học Trực Tuyến
              </h2>
              <p className="text-sm sm:text-base text-sky-100 font-medium leading-relaxed mb-4">
                Mọi trò chơi thầy cô thêm hoặc cập nhật sẽ được đồng bộ trực tuyến ngay lập tức đến mọi thiết bị của học sinh qua liên kết và mã QR dùng chung.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => {
                    setGameToEdit(null);
                    setIsEditorOpen(true);
                  }}
                  className="px-4 py-2 bg-white text-sky-700 hover:bg-sky-50 rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer flex items-center gap-2"
                >
                  <Plus className="w-4 h-4 text-sky-600 stroke-[3]" />
                  <span>Thêm Game Mới</span>
                </button>

                <button
                  onClick={() => setIsLabModalOpen(true)}
                  className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-extrabold rounded-xl text-xs sm:text-sm shadow-sm transition-all cursor-pointer flex items-center gap-2"
                >
                  <Laptop className="w-4 h-4" />
                  <span>Xuất Link Phòng Máy</span>
                </button>

                <button
                  onClick={() => setIsNetlifyModalOpen(true)}
                  className="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white font-extrabold rounded-xl text-xs sm:text-sm shadow-sm transition-all cursor-pointer flex items-center gap-2"
                >
                  <Cloud className="w-4 h-4" />
                  <span>Xuất Bản Netlify</span>
                </button>

                <button
                  onClick={() => handleOpenShare()}
                  className="px-4 py-2 bg-sky-400/30 hover:bg-sky-400/40 text-white border border-sky-300/40 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center gap-2"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Lấy Mã QR Lớp Học</span>
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Filter & Search Bar */}
        <FilterBar
          searchQuery={filterState.searchQuery}
          onSearchChange={(q) => setFilterState((prev) => ({ ...prev, searchQuery: q }))}
          selectedSubject={filterState.selectedSubject}
          onSubjectChange={(sub) => setFilterState((prev) => ({ ...prev, selectedSubject: sub }))}
          selectedGrade={filterState.selectedGrade}
          onGradeChange={(grade) => setFilterState((prev) => ({ ...prev, selectedGrade: grade }))}
          onlyFavorites={filterState.onlyFavorites}
          onToggleFavorites={() =>
            setFilterState((prev) => ({ ...prev, onlyFavorites: !prev.onlyFavorites }))
          }
          sortBy={filterState.sortBy}
          onSortChange={(sort) => setFilterState((prev) => ({ ...prev, sortBy: sort }))}
          totalFiltered={filteredGames.length}
        />

        {/* Games Grid or Empty State */}
        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center text-slate-400">
            <div className="w-10 h-10 border-4 border-sky-400 border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-sm font-medium">Đang kết nối kho dữ liệu trực tuyến...</p>
          </div>
        ) : filteredGames.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredGames.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                isStudentMode={isStudentMode || isLabMode}
                onPlay={handlePlayGame}
                onEdit={(g) => {
                  setGameToEdit(g);
                  setIsEditorOpen(true);
                }}
                onDelete={handleDeleteGame}
                onDuplicate={handleDuplicateGame}
                onToggleFavorite={handleToggleFavorite}
                onDownloadHtml={handleDownloadHtml}
                onShareGame={(g) => handleOpenShare(g)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-xs max-w-md mx-auto my-8">
            <div className="w-16 h-16 rounded-2xl bg-sky-50 text-sky-500 mx-auto flex items-center justify-center mb-4">
              <SearchX className="w-8 h-8" />
            </div>
            <h3 className="font-extrabold text-slate-800 text-lg mb-1 font-display">
              Không tìm thấy trò chơi nào
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed mb-6">
              Không có trò chơi nào phù hợp với bộ lọc hiện tại. Hãy thử chọn môn học khác hoặc xóa bộ lọc tìm kiếm!
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() =>
                  setFilterState({
                    searchQuery: '',
                    selectedSubject: 'Tất cả',
                    selectedGrade: 'Tất cả',
                    onlyFavorites: false,
                    sortBy: 'newest'
                  })
                }
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Xóa bộ lọc
              </button>
              {!isStudentMode && !isLabMode && (
                <button
                  onClick={() => {
                    setGameToEdit(null);
                    setIsEditorOpen(true);
                  }}
                  className="px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-xs"
                >
                  + Thêm Game Mới
                </button>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-sky-100 bg-white/80 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-medium">
            <Smile className="w-4 h-4 text-sky-500" />
            <span>Kho Game Học Tập Tiểu Học · Đồng bộ dữ liệu dùng chung & Chia sẻ phòng máy</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Dùng chung trực tuyến</span>
            <span>·</span>
            <span>Phòng máy an toàn</span>
            <span>·</span>
            <span>Tự động khóa học sinh</span>
          </div>
        </div>
      </footer>

      {/* Game Player Modal */}
      {activeGame && (
        <GamePlayerModal
          game={activeGame}
          onClose={() => setActiveGame(null)}
          onDownloadHtml={handleDownloadHtml}
          canDownload={!isStudentMode && !isLabMode}
          onShareGame={(g) => handleOpenShare(g)}
        />
      )}

      {/* Game Editor Modal (Teacher only) */}
      <GameEditorModal
        isOpen={isEditorOpen}
        gameToEdit={gameToEdit}
        draft={gameDraft}
        onClose={() => {
          setIsEditorOpen(false);
          setGameToEdit(null);
          setGameDraft(null);
        }}
        onSave={handleSaveGame}
      />

      {/* AI Game Generator (Teacher only) */}
      {!isStudentMode && (
        <AiGameModal
          isOpen={isAiOpen}
          onClose={() => setIsAiOpen(false)}
          onUse={(draft) => {
            setIsAiOpen(false);
            setGameToEdit(null);
            setGameDraft(draft);
            setIsEditorOpen(true);
          }}
        />
      )}

      {/* Share & QR Code Modal */}
      <ShareModal
        isOpen={isShareModalOpen}
        game={shareTargetGame}
        onClose={() => {
          setIsShareModalOpen(false);
          setShareTargetGame(null);
        }}
      />

      {/* Computer Lab Export Modal */}
      <LabExportModal
        isOpen={isLabModalOpen}
        onClose={() => setIsLabModalOpen(false)}
      />

      {/* Netlify & GitHub CI/CD Export Modal */}
      <NetlifyModal
        isOpen={isNetlifyModalOpen}
        onClose={() => setIsNetlifyModalOpen(false)}
        totalGames={games.length}
      />

      {/* Teacher PIN Modal */}
      <PinModal
        isOpen={pinModalState.isOpen}
        mode={pinModalState.mode}
        forced={pinModalState.forced}
        currentPinPrefill={pinModalState.forced ? DEFAULT_PIN : undefined}
        onClose={() => setPinModalState((prev) => ({ ...prev, isOpen: false }))}
        onSuccess={() => {
          if (pinModalState.mode === 'unlock') {
            handleUnlockTeacherSuccess();
          } else {
            showToast('Đã đổi mã PIN giáo viên thành công!', 'success');
          }
        }}
      />

      {/* Teacher Guide Modal */}
      <InstructionsModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />

      {/* Confirmation Dialog */}
      <ConfirmModal
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmLabel={confirmDialog.confirmLabel}
        isDestructive={confirmDialog.isDestructive}
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
      />

      {/* Toast Notification Alert */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 animate-in slide-in-from-bottom-3 fade-in duration-200">
          <div
            className={`px-4 py-3 rounded-2xl shadow-xl border text-xs sm:text-sm font-semibold flex items-center gap-2.5 ${
              toast.type === 'error'
                ? 'bg-rose-600 text-white border-rose-500'
                : toast.type === 'info'
                ? 'bg-slate-900 text-white border-slate-800'
                : 'bg-emerald-600 text-white border-emerald-500'
            }`}
          >
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
