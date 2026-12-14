import React, { useState, useEffect, useRef } from 'react';
import { X, Upload, Code, FileText, CheckCircle2, AlertCircle, Sparkles, Play, Eye } from 'lucide-react';
import { GameItem, SubjectType, GradeType } from '../types/game';
import { SAMPLE_GAME_TEMPLATE } from '../data/initialGames';

interface GameEditorModalProps {
  isOpen: boolean;
  gameToEdit: GameItem | null;
  onClose: () => void;
  onSave: (game: GameItem) => void;
  // Bản nháp từ AI: điền sẵn vào form khi thêm game mới
  draft?: Partial<GameItem> | null;
}

const SUBJECT_LIST: SubjectType[] = [
  'Toán',
  'Tiếng Việt',
  'Tin học',
  'Tự nhiên & Xã hội',
  'Tiếng Anh',
  'Kỹ năng sống'
];

const GRADE_LIST: GradeType[] = [
  'Lớp 1',
  'Lớp 2',
  'Lớp 3',
  'Lớp 4',
  'Lớp 5'
];

export const GameEditorModal: React.FC<GameEditorModalProps> = ({
  isOpen,
  gameToEdit,
  onClose,
  onSave,
  draft
}) => {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<SubjectType>('Toán');
  const [grade, setGrade] = useState<GradeType>('Lớp 1');
  const [author, setAuthor] = useState('');
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState('');
  const [htmlCode, setHtmlCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const [isDragOver, setIsDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (gameToEdit) {
      setTitle(gameToEdit.title);
      setSubject(gameToEdit.subject);
      setGrade(gameToEdit.grade);
      setAuthor(gameToEdit.author || '');
      setDescription(gameToEdit.description || '');
      setInstructions(gameToEdit.instructions || '');
      setHtmlCode(gameToEdit.htmlCode || '');
      setErrorMsg('');
      setActiveTab('edit');
    } else {
      setTitle(draft?.title || '');
      setSubject(draft?.subject || 'Toán');
      setGrade(draft?.grade || 'Lớp 1');
      setAuthor(draft?.author || '');
      setDescription(draft?.description || '');
      setInstructions(draft?.instructions || '');
      setHtmlCode(draft?.htmlCode || '');
      setErrorMsg('');
      setActiveTab('edit');
    }
  }, [gameToEdit, isOpen, draft]);

  if (!isOpen) return null;

  const handleFileUpload = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.html') && !file.name.toLowerCase().endsWith('.htm')) {
      setErrorMsg('Vui lòng chọn tệp có định dạng .html hoặc .htm');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content) {
        setHtmlCode(content);
        // Auto fill title if empty
        if (!title) {
          const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
          setTitle(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
        }
        setErrorMsg('');
      }
    };
    reader.onerror = () => {
      setErrorMsg('Có lỗi xảy ra khi đọc tệp tin. Vui lòng thử lại!');
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleInsertTemplate = () => {
    if (htmlCode && !confirm('Bạn có chắc muốn chèn mã mẫu? Mã hiện tại sẽ bị thay thế.')) {
      return;
    }
    setHtmlCode(SAMPLE_GAME_TEMPLATE);
    if (!title) setTitle('Trò Chơi Trắc Nghiệm Mẫu');
    setErrorMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Vui lòng nhập tên trò chơi!');
      return;
    }
    if (!htmlCode.trim()) {
      setErrorMsg('Vui lòng tải lên file hoặc dán mã HTML của trò chơi!');
      return;
    }

    const newGame: GameItem = {
      id: gameToEdit ? gameToEdit.id : 'game-' + Date.now(),
      title: title.trim(),
      subject,
      grade,
      author: author.trim() || 'Giáo viên',
      description: description.trim() || 'Trò chơi học tập bổ ích cho học sinh.',
      instructions: instructions.trim(),
      htmlCode: htmlCode.trim(),
      playCount: gameToEdit ? gameToEdit.playCount : 0,
      isFavorite: gameToEdit ? gameToEdit.isFavorite : false,
      createdAt: gameToEdit ? gameToEdit.createdAt : Date.now(),
      updatedAt: Date.now(),
      isBuiltIn: false
    };

    onSave(newGame);
  };

  const codeSizeKB = (new Blob([htmlCode]).size / 1024).toFixed(1);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl border border-sky-100 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-sky-50/70 border-b border-sky-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-500 text-white flex items-center justify-center shadow-sm">
              <Code className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 font-display">
                {gameToEdit ? 'Chỉnh Sửa Trò Chơi' : 'Thêm Trò Chơi Mới Vào Kho'}
              </h2>
              <p className="text-xs text-slate-500">
                Tải lên tệp .html hoặc dán mã nguồn trực tiếp dành cho học sinh tiểu học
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

        {/* Tab switch: Chỉnh sửa vs Xem trước trực tiếp */}
        <div className="px-6 pt-3 pb-0 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('edit')}
              className={`px-4 py-2 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'edit'
                  ? 'border-sky-500 text-sky-600 bg-white rounded-t-xl'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Nội dung & Mã nguồn</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              disabled={!htmlCode.trim()}
              className={`px-4 py-2 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'preview'
                  ? 'border-sky-500 text-sky-600 bg-white rounded-t-xl'
                  : 'border-transparent text-slate-500 hover:text-slate-800 disabled:opacity-40'
              }`}
            >
              <Eye className="w-4 h-4" />
              <span>Xem trước trực tiếp (Live Preview)</span>
            </button>
          </div>

          <div className="text-xs text-slate-400 pb-2 hidden sm:block">
            {htmlCode ? `Dung lượng: ${codeSizeKB} KB` : 'Chưa nạp mã HTML'}
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-center gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {activeTab === 'preview' ? (
            <div className="h-[460px] bg-slate-900 rounded-2xl overflow-hidden border border-slate-700 flex flex-col">
              <div className="bg-slate-800 px-4 py-2 text-xs text-slate-300 flex items-center justify-between border-b border-slate-700">
                <span className="flex items-center gap-2">
                  <Play className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Khung chạy thử game tương tác</span>
                </span>
                <span className="text-[11px] text-slate-400">Sandbox bảo mật</span>
              </div>
              <iframe
                srcDoc={htmlCode}
                title="Xem trước game"
                sandbox="allow-scripts allow-same-origin allow-forms allow-modals"
                className="w-full h-full border-0 bg-white"
              />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Row 1: Title, Subject, Grade */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-1">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Tên trò chơi <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="VD: Phi Thuyền Toán Học"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:border-sky-500 focus:bg-white outline-none transition-all"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Môn học <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value as SubjectType)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:border-sky-500 focus:bg-white outline-none transition-all"
                  >
                    {SUBJECT_LIST.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Khối lớp <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value as GradeType)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:border-sky-500 focus:bg-white outline-none transition-all"
                  >
                    {GRADE_LIST.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 2: Author & Description */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Tác giả / Thầy Cô biên soạn
                  </label>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="VD: Cô Mai Hương (Khối 1)"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:border-sky-500 focus:bg-white outline-none transition-all"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Mô tả ngắn về trò chơi
                  </label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Mô tả mục tiêu bài học hoặc kỹ năng rèn luyện..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:border-sky-500 focus:bg-white outline-none transition-all"
                  />
                </div>
              </div>

              {/* Row 3: Instructions */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Hướng dẫn học sinh cách chơi
                </label>
                <textarea
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Bước 1: Quan sát màn hình... Bước 2: Dùng chuột hoặc bàn phím để..."
                  rows={2}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:border-sky-500 focus:bg-white outline-none transition-all"
                />
              </div>

              {/* HTML Code Upload Area */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <span>Mã nguồn HTML5 của trò chơi</span>
                    <span className="text-rose-500">*</span>
                  </label>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleInsertTemplate}
                      className="text-xs text-sky-600 hover:text-sky-700 font-semibold flex items-center gap-1 hover:underline"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      <span>Chèn mã mẫu</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Chọn file .html</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".html,.htm"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handleFileUpload(e.target.files[0]);
                        }
                      }}
                      className="hidden"
                    />
                  </div>
                </div>

                {/* Drag and Drop Zone or Textarea */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragOver(true);
                  }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={handleDrop}
                  className={`relative rounded-2xl border-2 transition-all ${
                    isDragOver
                      ? 'border-sky-500 bg-sky-50/50'
                      : 'border-slate-200 bg-slate-900'
                  }`}
                >
                  <textarea
                    value={htmlCode}
                    onChange={(e) => {
                      setHtmlCode(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder={`<!-- Kéo thả file .html vào đây hoặc dán mã HTML/CSS/JS của game vào khung này -->\n<!DOCTYPE html>\n<html>\n...`}
                    rows={9}
                    spellCheck={false}
                    className="w-full p-4 font-mono text-xs text-sky-300 bg-transparent outline-none resize-none placeholder-slate-500 selection:bg-sky-500 selection:text-white"
                  />
                  {!htmlCode && (
                    <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center text-slate-400 p-4">
                      <Upload className="w-8 h-8 mb-2 text-slate-500 stroke-[1.5]" />
                      <p className="text-sm font-semibold text-slate-300">
                        Kéo thả file .html vào đây hoặc bấm &quot;Chọn file .html&quot;
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Hỗ trợ các game xuất từ Scratch HTML5, Canva, Genially, hoặc lập trình thuần HTML/JS
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
          >
            Hủy bỏ
          </button>

          <div className="flex items-center gap-2">
            {htmlCode.trim() && (
              <button
                type="button"
                onClick={() => setActiveTab(activeTab === 'edit' ? 'preview' : 'edit')}
                className="px-4 py-2.5 rounded-xl border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100 font-semibold text-xs sm:text-sm transition-colors cursor-pointer flex items-center gap-1.5"
              >
                {activeTab === 'edit' ? (
                  <>
                    <Eye className="w-4 h-4" />
                    <span>Thử nghiệm game</span>
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4" />
                    <span>Quay lại chỉnh sửa</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={handleSubmit}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-sky-500/25 active:translate-y-0.5 transition-all cursor-pointer flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{gameToEdit ? 'Cập Nhật Game' : 'Lưu Vào Kho Game'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
