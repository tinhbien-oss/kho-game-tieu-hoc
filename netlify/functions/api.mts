// Backend dùng chung cho "Kho Game Học Tập Tiểu Học" khi chạy trên Netlify.
// Dữ liệu lưu trong Netlify Blobs => mọi máy tính / iPad đều thấy cùng một kho game.
import { DEFAULT_PIN, games, meta, aiJobs, checkPin, sha256 } from '../lib/shared.mts';
import { aiConfigured } from '../lib/ai.mts';
import bundledGames from '../../src/data/bundledGames.json' with { type: 'json' };

type Game = Record<string, any> & { id: string; title: string; htmlCode: string };

const ID_RE = /^[\w.-]{1,100}$/;
const JOB_RE = /^[\w-]{8,64}$/;

// Quy tắc PIN mới (khớp với giao diện)
function pinProblem(p: string, current: string): string | null {
  if (p.length < 6) return 'Mã PIN mới phải có ít nhất 6 ký tự';
  if (p.length > 20) return 'Mã PIN mới tối đa 20 ký tự';
  if (p === current) return 'Mã PIN mới phải khác mã PIN hiện tại';
  if (p === DEFAULT_PIN || /^(.)\1+$/.test(p)) return 'Mã PIN này quá dễ đoán, hãy chọn mã khác';
  return null;
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
const fail = (message: string, status = 400) => json({ success: false, message }, status);

// Lần đầu chạy: nạp bộ game mẫu đi kèm bản build (chỉ nạp 1 lần duy nhất)
async function ensureSeeded() {
  const m = meta();
  if (await m.get('seeded')) return;
  const g = games();
  for (const item of bundledGames as Game[]) {
    await g.setJSON(`game/${item.id}`, item);
  }
  await m.set('seeded', String(Date.now()));
}

async function listGames(): Promise<Game[]> {
  await ensureSeeded();
  const g = games();
  const { blobs } = await g.list({ prefix: 'game/' });
  const items = await Promise.all(blobs.map((b) => g.get(b.key, { type: 'json' }) as Promise<Game | null>));
  return (items.filter(Boolean) as Game[]).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

async function readStats() {
  const s = (await meta().get('stats', { type: 'json' })) as { totalVisits: number; totalPlays: number } | null;
  if (s) return s;
  const totalPlays = (bundledGames as Game[]).reduce((n, x) => n + (x.playCount || 0), 0);
  return { totalVisits: 0, totalPlays };
}

function cleanGame(input: Partial<Game>, existing?: Game): Game {
  const now = Date.now();
  const id = existing?.id ?? (input.id && ID_RE.test(input.id) ? input.id : `game-${now}-${Math.random().toString(36).slice(2, 7)}`);
  return {
    isFavorite: false,
    playCount: 0,
    ...existing,
    ...input,
    id,
    title: String(input.title ?? existing?.title ?? '').trim(),
    htmlCode: String(input.htmlCode ?? existing?.htmlCode ?? ''),
    createdAt: existing?.createdAt ?? input.createdAt ?? now,
    updatedAt: now
  } as Game;
}

export default async (req: Request): Promise<Response> => {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/\.netlify\/functions\/api/, '').replace(/^\/api/, '').replace(/\/+$/, '') || '/';
  const method = req.method.toUpperCase();
  const seg = path.split('/').filter(Boolean); // ['games', ':id', 'play']

  const needTeacher = async () => !(await checkPin(req.headers.get('x-teacher-pin')));
  const body = async () => {
    try { return await req.json(); } catch { return null; }
  };

  try {
    if (path === '/health') {
      const list = await listGames();
      return json({ success: true, count: list.length, backend: 'netlify-blobs' });
    }

    // ---- Games ----
    if (seg[0] === 'games' && seg.length === 1) {
      if (method === 'GET') {
        const all = await listGames();
        // Học sinh chỉ nhận danh sách (không kèm mã nguồn); giáo viên (có PIN) nhận đầy đủ
        const teacher = !(await needTeacher());
        return json({ success: true, games: teacher ? all : all.map((g) => ({ ...g, htmlCode: '' })) });
      }
      if (method === 'POST') {
        if (await needTeacher()) return fail('Cần mở khóa Chế độ Giáo viên (nhập mã PIN) để thực hiện thao tác này', 401);
        const data = await body();
        if (!data?.title || !data?.htmlCode) return fail('Thiếu tên trò chơi hoặc mã nguồn HTML');
        await ensureSeeded();
        const game = cleanGame({ ...data, playCount: 0, isFavorite: false, isBuiltIn: false });
        await games().setJSON(`game/${game.id}`, game);
        return json({ success: true, game }, 201);
      }
    }

    if (seg[0] === 'games' && seg.length === 2) {
      const id = seg[1];
      if (!ID_RE.test(id)) return fail('Mã trò chơi không hợp lệ');
      const key = `game/${id}`;
      const existing = (await games().get(key, { type: 'json' })) as Game | null;
      if (method === 'GET') {
        return existing ? json({ success: true, game: existing }) : fail('Không tìm thấy trò chơi', 404);
      }
      if (method === 'PUT') {
        if (await needTeacher()) return fail('Cần mở khóa Chế độ Giáo viên (nhập mã PIN) để thực hiện thao tác này', 401);
        if (!existing) return fail('Không tìm thấy trò chơi để cập nhật', 404);
        const data = await body();
        if (!data) return fail('Dữ liệu không hợp lệ');
        const game = cleanGame({ ...data, playCount: existing.playCount }, existing);
        await games().setJSON(key, game);
        return json({ success: true, game });
      }
      if (method === 'DELETE') {
        if (await needTeacher()) return fail('Cần mở khóa Chế độ Giáo viên (nhập mã PIN) để thực hiện thao tác này', 401);
        if (!existing) return fail('Không tìm thấy trò chơi để xóa', 404);
        await games().delete(key);
        return json({ success: true, message: 'Đã xóa trò chơi thành công' });
      }
    }

    if (seg[0] === 'games' && seg[2] === 'play' && method === 'POST') {
      const id = seg[1];
      if (!ID_RE.test(id)) return fail('Mã trò chơi không hợp lệ');
      const key = `game/${id}`;
      const existing = (await games().get(key, { type: 'json' })) as Game | null;
      if (!existing) return fail('Không tìm thấy trò chơi', 404);
      existing.playCount = (existing.playCount || 0) + 1;
      const stats = await readStats();
      stats.totalPlays += 1;
      await Promise.all([games().setJSON(key, existing), meta().setJSON('stats', stats)]);
      return json({ success: true, playCount: existing.playCount, totalPlays: stats.totalPlays, stats });
    }

    // ---- Thống kê ----
    if (path === '/stats' && method === 'GET') return json({ success: true, stats: await readStats() });
    if (path === '/stats/visit' && method === 'POST') {
      const stats = await readStats();
      stats.totalVisits += 1;
      await meta().setJSON('stats', stats);
      return json({ success: true, stats });
    }

    // ---- AI tạo game ----
    if (path === '/ai/status' && method === 'GET') {
      const provider = aiConfigured(process.env as Record<string, string | undefined>);
      return json({ success: true, configured: !!provider, provider });
    }
    if (seg[0] === 'ai' && seg[1] === 'jobs' && seg.length === 3 && method === 'GET') {
      if (await needTeacher()) return fail('Cần mở khóa Chế độ Giáo viên (nhập mã PIN) để thực hiện thao tác này', 401);
      if (!JOB_RE.test(seg[2])) return fail('Mã công việc không hợp lệ');
      const key = `job/${seg[2]}`;
      const job = (await aiJobs().get(key, { type: 'json' })) as Record<string, any> | null;
      if (!job) return json({ success: true, status: 'pending' });
      if (job.status === 'done' || job.status === 'error') await aiJobs().delete(key);
      return json({ success: true, ...job });
    }

    // ---- Nhập / khôi phục ----
    if (path === '/import' && method === 'POST') {
      if (await needTeacher()) return fail('Cần mở khóa Chế độ Giáo viên (nhập mã PIN) để thực hiện thao tác này', 401);
      const data = await body();
      const list: Game[] = Array.isArray(data) ? data : data?.games;
      if (!Array.isArray(list)) return fail('Định dạng dữ liệu không hợp lệ');
      await ensureSeeded();
      let count = 0;
      for (const item of list) {
        if (!item?.title || !item?.htmlCode) continue;
        const key = item.id && ID_RE.test(item.id) ? `game/${item.id}` : null;
        const existing = key ? ((await games().get(key, { type: 'json' })) as Game | null) : null;
        const game = existing ? cleanGame(item, existing) : cleanGame(item);
        await games().setJSON(`game/${game.id}`, game);
        count++;
      }
      return json({ success: true, count, games: await listGames() });
    }

    if (path === '/reset' && method === 'POST') {
      if (await needTeacher()) return fail('Cần mở khóa Chế độ Giáo viên (nhập mã PIN) để thực hiện thao tác này', 401);
      const g = games();
      const { blobs } = await g.list({ prefix: 'game/' });
      await Promise.all(blobs.map((b) => g.delete(b.key)));
      for (const item of bundledGames as Game[]) await g.setJSON(`game/${item.id}`, item);
      await meta().set('seeded', String(Date.now()));
      return json({ success: true, games: await listGames() });
    }

    // ---- Mã PIN giáo viên ----
    if (path === '/pin/verify' && method === 'POST') {
      const data = await body();
      if (!data?.pin) return fail('Chưa nhập mã PIN');
      return (await checkPin(String(data.pin))) ? json({ success: true, message: 'Xác thực thành công' }) : fail('Mã PIN giáo viên không chính xác', 401);
    }
    if (path === '/pin/change' && method === 'POST') {
      const data = await body();
      if (!(await checkPin(data?.currentPin))) return fail('Mã PIN hiện tại không đúng', 401);
      const bad = pinProblem(String(data?.newPin ?? ''), String(data?.currentPin ?? ''));
      if (bad) return fail(bad);
      await meta().setJSON('config', { pinHash: await sha256(String(data.newPin)) });
      return json({ success: true, message: 'Đã đổi mã PIN giáo viên thành công' });
    }

    return fail('Không tìm thấy đường dẫn API', 404);
  } catch (err) {
    console.error('API error', err);
    return fail('Lỗi máy chủ khi xử lý yêu cầu', 500);
  }
};
