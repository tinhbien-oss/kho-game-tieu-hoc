// Background Function: chạy tối đa 15 phút nên đủ thời gian để AI viết game.
// Kết quả được ghi vào Netlify Blobs; trình duyệt hỏi lại qua /api/ai/jobs/:id.
import { aiJobs, checkPin } from '../lib/shared.mts';
import { generateGameHtml } from '../lib/ai.mts';

const JOB_RE = /^[\w-]{8,64}$/;

export default async (req: Request): Promise<void> => {
  let body: any = null;
  try { body = await req.json(); } catch { return; }
  const jobId = String(body?.jobId ?? '');
  if (!JOB_RE.test(jobId)) return;

  const jobs = aiJobs();
  const key = `job/${jobId}`;

  if (!(await checkPin(req.headers.get('x-teacher-pin')))) {
    await jobs.setJSON(key, { status: 'error', message: 'Cần mở khóa Chế độ Giáo viên (nhập mã PIN)' });
    return;
  }
  await jobs.setJSON(key, { status: 'running', startedAt: Date.now() });

  try {
    const r = await generateGameHtml(
      {
        request: String(body.request ?? ''),
        subject: body.subject ? String(body.subject) : undefined,
        grade: body.grade ? String(body.grade) : undefined,
        gameType: body.gameType ? String(body.gameType) : undefined,
        previousHtml: body.previousHtml ? String(body.previousHtml) : undefined
      },
      process.env as Record<string, string | undefined>
    );
    await jobs.setJSON(key, { status: 'done', ...r });
  } catch (e) {
    console.error('AI generate error', e);
    await jobs.setJSON(key, { status: 'error', message: e instanceof Error ? e.message : 'Không tạo được game' });
  }
};
