import { request, teacherSession, ApiError } from './api';

export interface AiGameRequest {
  request: string;
  subject?: string;
  grade?: string;
  gameType?: string;
  previousHtml?: string; // có khi nhờ AI chỉnh sửa game vừa tạo
}

export interface AiGameResult {
  title: string;
  description: string;
  instructions: string;
  html: string;
}

const POLL_MS = 3000;
const TIMEOUT_MS = 8 * 60 * 1000;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const newJobId = () =>
  (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`).replace(/[^\w-]/g, '');

export const aiService = {
  // Máy chủ đã cài khóa AI chưa?
  async isConfigured(): Promise<boolean> {
    try {
      const data = await request<{ configured: boolean }>('/ai/status');
      return !!data.configured;
    } catch {
      return false;
    }
  },

  // Gửi yêu cầu rồi hỏi kết quả định kỳ (AI viết game mất khoảng 30-120 giây)
  async generate(params: AiGameRequest, onTick?: (seconds: number) => void, signal?: AbortSignal): Promise<AiGameResult> {
    const pin = teacherSession.get();
    if (!pin) throw new ApiError('Cần mở khóa Chế độ Giáo viên (nhập mã PIN) để dùng AI', 401);

    const jobId = newJobId();
    let res: Response;
    try {
      res = await fetch('/.netlify/functions/generate-background', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-teacher-pin': pin },
        body: JSON.stringify({ jobId, ...params })
      });
    } catch {
      throw new Error('Không kết nối được máy chủ. Hãy kiểm tra mạng rồi thử lại.');
    }
    if (res.status === 401) {
      teacherSession.clear();
      throw new ApiError('Phiên giáo viên đã hết hạn, hãy nhập lại mã PIN', 401);
    }
    if (res.status === 404) throw new Error('Website chưa có chức năng AI (thiếu Netlify Function). Hãy deploy lại bản mới nhất.');
    if (res.status >= 400) throw new Error(`Không gửi được yêu cầu (mã ${res.status})`);

    const started = Date.now();
    while (Date.now() - started < TIMEOUT_MS) {
      await sleep(POLL_MS);
      if (signal?.aborted) throw new Error('Đã hủy');
      onTick?.(Math.round((Date.now() - started) / 1000));
      const job = await request<{ status: string; message?: string } & Partial<AiGameResult>>(`/ai/jobs/${jobId}`, {}, { teacher: true });
      if (job.status === 'done' && job.html) {
        return { title: job.title || 'Trò chơi mới (AI)', description: job.description || '', instructions: job.instructions || '', html: job.html };
      }
      if (job.status === 'error') throw new Error(job.message || 'AI không tạo được game');
    }
    throw new Error('AI trả lời quá lâu. Hãy thử lại với yêu cầu đơn giản hơn.');
  }
};
