import React, { useEffect, useRef, useState } from 'react';
import { X, Sparkles, Wand2, RefreshCw, CheckCircle2, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { SubjectType, GradeType } from '../types/game';
import { aiService, AiGameResult } from '../services/aiService';

export interface AiGameDraft {
  title: string;
  subject: SubjectType;
  grade: GradeType;
  description: string;
  instructions: string;
  htmlCode: string;
}

interface AiGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUse: (draft: AiGameDraft) => void;
}

const SUBJECTS: SubjectType[] = ['Toán', 'Tiếng Việt', 'Tin học', 'Tự nhiên & Xã hội', 'Tiếng Anh', 'Kỹ năng sống'];
const GRADES: GradeType[] = ['Lớp 1', 'Lớp 2', 'Lớp 3', 'Lớp 4', 'Lớp 5'];
const TYPES = ['AI tự chọn', 'Trắc nghiệm', 'Nối cặp', 'Lật thẻ ghi nhớ', 'Kéo thả', 'Điền khuyết', 'Đúng / Sai', 'Ô chữ'];
const EXAMPLES = [
  'Phép cộng, trừ trong phạm vi 20, có nhân vật chú ếch nhảy qua lá sen khi trả lời đúng',
  'Phân biệt các từ chứa vần "ăn" và "ân", mỗi lượt chọn từ viết đúng chính tả',
  'Nối từ tiếng Anh với hình emoji về các con vật quen thuộc',
  'Nhận biết các hành vi an toàn khi tham gia giao thông'
];

const WAIT_TIPS = ['AI đang soạn câu hỏi...', 'AI đang vẽ giao diện...', 'AI đang viết luật chơi...', 'Sắp xong rồi, chờ thêm chút nhé...'];

export const AiGameModal: React.FC<AiGameModalProps> = ({ isOpen, onClose, onUse }) => {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [request, setRequest] = useState('');
  const [subject, setSubject] = useState<SubjectType>('Toán');
  const [grade, setGrade] = useState<GradeType>('Lớp 1');
  const [gameType, setGameType] = useState(TYPES[0]);
  const [refine, setRefine] = useState('');
  const [result, setResult] = useState<AiGameResult | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState('');
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setConfigured(null);
    aiService.isConfigured().then(setConfigured);
  }, [isOpen]);

  // Đóng modal thì hủy việc đang chờ
  useEffect(() => () => abortRef.current?.abort(), []);

  if (!isOpen) return null;

  const run = async (opts: { refineText?: string }) => {
    if (isBusy) return;
    const text = opts.refineText ?? request;
    if (text.trim().length < 5) {
      setError('Hãy mô tả game bạn muốn (ít nhất vài từ).');
      return;
    }
    setError('');
    setIsBusy(true);
    setSeconds(0);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const r = await aiService.generate(
        {
          request: text,
          subject,
          grade,
          gameType: gameType === TYPES[0] ? undefined : gameType,
          previousHtml: opts.refineText ? result?.html : undefined
        },
        setSeconds,
        ctrl.signal
      );
      setResult(r);
      setRefine('');
    } catch (e) {
      if (!ctrl.signal.aborted) setError(e instanceof Error ? e.message : 'Không tạo được game');
    } finally {
      setIsBusy(false);
    }
  };

  const handleClose = () => {
    abortRef.current?.abort();
    onClose();
  };

  const handleUse = () => {
    if (!result) return;
    onUse({ title: result.title, subject, grade, description: result.description, instructions: result.instructions, htmlCode: result.html });
  };

  const field = 'w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-violet-500 focus:bg-white rounded-xl text-sm outline-none transition-all';

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 w-full max-w-5xl max-h-[94vh] overflow-y-auto">
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-violet-100 text-violet-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 font-display">Tạo game bằng AI</h3>
              <p className="text-xs text-slate-500">Mô tả bài học, AI viết thành trò chơi để bạn xem thử và lưu vào kho</p>
            </div>
          </div>
          <button onClick={handleClose} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 grid lg:grid-cols-5 gap-5">
          {/* Cột trái: yêu cầu */}
          <div className="lg:col-span-2 space-y-4">
            {configured === false && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs leading-relaxed">
                Website chưa được cài khóa AI. Trên Netlify vào <strong>Site configuration → Environment variables</strong>, thêm biến{' '}
                <code className="bg-white px-1 rounded">GEMINI_API_KEY</code> (khóa lấy miễn phí tại aistudio.google.com/apikey) rồi deploy lại.
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Bạn muốn game như thế nào?</label>
              <textarea
                value={request}
                onChange={(e) => setRequest(e.target.value)}
                rows={5}
                maxLength={2000}
                disabled={isBusy}
                placeholder="Ví dụ: Game luyện phép cộng trong phạm vi 10, có hình con vật dễ thương, 10 câu mỗi lượt..."
                className={`${field} resize-none`}
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {EXAMPLES.map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    disabled={isBusy}
                    onClick={() => setRequest(ex)}
                    className="text-[11px] px-2 py-1 rounded-lg bg-violet-50 text-violet-700 hover:bg-violet-100 text-left cursor-pointer"
                  >
                    {ex.length > 48 ? ex.slice(0, 48) + '…' : ex}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Môn học</label>
                <select value={subject} onChange={(e) => setSubject(e.target.value as SubjectType)} disabled={isBusy} className={field}>
                  {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Khối lớp</label>
                <select value={grade} onChange={(e) => setGrade(e.target.value as GradeType)} disabled={isBusy} className={field}>
                  {GRADES.map((g) => <option key={g}>{g}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Kiểu trò chơi</label>
              <div className="flex flex-wrap gap-1.5">
                {TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    disabled={isBusy}
                    onClick={() => setGameType(t)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${gameType === t ? 'bg-violet-600 border-violet-600 text-white' : 'bg-white border-slate-200 text-slate-600 hover:border-violet-300'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => run({})}
              disabled={isBusy || configured === false}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-600 hover:from-violet-600 hover:to-fuchsia-700 disabled:opacity-50 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
            >
              {isBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : result ? <RefreshCw className="w-4 h-4" /> : <Wand2 className="w-4 h-4" />}
              {isBusy ? 'AI đang tạo game...' : result ? 'Tạo lại từ đầu' : 'Tạo game'}
            </button>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Cột phải: xem thử */}
          <div className="lg:col-span-3 flex flex-col gap-3">
            <div className="relative rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden h-[48vh] lg:h-[56vh]">
              {result && !isBusy ? (
                <iframe
                  title="Xem thử game AI"
                  srcDoc={result.html}
                  sandbox="allow-scripts allow-forms"
                  className="w-full h-full border-0 bg-white"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 text-slate-500">
                  {isBusy ? (
                    <>
                      <Loader2 className="w-10 h-10 animate-spin text-violet-500 mb-3" />
                      <p className="font-semibold text-slate-700">{WAIT_TIPS[Math.min(Math.floor(seconds / 20), WAIT_TIPS.length - 1)]}</p>
                      <p className="text-xs mt-1">Đã chờ {seconds} giây (thường mất 30 - 120 giây). Vui lòng không đóng cửa sổ.</p>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-10 h-10 text-slate-300 mb-3" />
                      <p className="text-sm">Game AI tạo ra sẽ hiện ở đây để bạn chơi thử.</p>
                    </>
                  )}
                </div>
              )}
            </div>

            {result && !isBusy && (
              <>
                <div className="flex items-start gap-2 text-xs text-emerald-700 bg-emerald-50 rounded-xl p-3">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span><strong>{result.title}</strong>. Hãy chơi thử, kiểm tra kiến thức kỹ trước khi cho học sinh dùng.</span>
                </div>
                <div className="flex gap-2">
                  <input
                    value={refine}
                    onChange={(e) => setRefine(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && refine.trim() && run({ refineText: refine })}
                    placeholder="Muốn sửa gì? Ví dụ: tăng lên 15 câu, đổi nền màu xanh, thêm bộ đếm giờ"
                    className={field}
                  />
                  <button
                    onClick={() => run({ refineText: refine })}
                    disabled={!refine.trim()}
                    className="px-4 py-2 rounded-xl bg-violet-100 hover:bg-violet-200 text-violet-700 font-bold text-xs disabled:opacity-50 whitespace-nowrap cursor-pointer"
                  >
                    Sửa tiếp
                  </button>
                </div>
                <button
                  onClick={handleUse}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
                >
                  Dùng game này, đặt tên và lưu vào kho <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
