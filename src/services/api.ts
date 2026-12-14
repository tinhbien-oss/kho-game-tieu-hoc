import { GameItem } from '../types/game';
import { dbService } from './db';
import bundledGamesData from '../data/bundledGames.json';

const API_BASE = '/api';
const PIN_SESSION_KEY = 'teacher_pin_session_v1';
const FAV_KEY = 'kho_game_favs_v1';

export type DataSource = 'server' | 'cache' | 'bundled';

// Lỗi trả về từ máy chủ (có message tiếng Việt để hiện cho giáo viên)
export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// --- Mã PIN giáo viên được giữ trong phiên làm việc (đóng tab là hết) ---
export const teacherSession = {
  get(): string | null {
    try { return sessionStorage.getItem(PIN_SESSION_KEY); } catch { return null; }
  },
  set(pin: string) {
    try { sessionStorage.setItem(PIN_SESSION_KEY, pin); } catch { /* ignore */ }
  },
  clear() {
    try { sessionStorage.removeItem(PIN_SESSION_KEY); } catch { /* ignore */ }
  }
};

// --- Yêu thích: lưu riêng trên từng máy (không ảnh hưởng học sinh khác) ---
function readFavs(): Set<string> {
  try { return new Set(JSON.parse(localStorage.getItem(FAV_KEY) || '[]')); } catch { return new Set(); }
}
function writeFavs(s: Set<string>) {
  try { localStorage.setItem(FAV_KEY, JSON.stringify([...s])); } catch { /* ignore */ }
}
const withLocalFavs = (list: GameItem[]): GameItem[] => {
  const favs = readFavs();
  return list.map((g) => ({ ...g, isFavorite: favs.has(g.id) }));
};

// Gọi API; ném ApiError nếu máy chủ trả lỗi, ném Error nếu mất kết nối
export async function request<T = any>(path: string, init: RequestInit = {}, opts: { teacher?: boolean } = {}): Promise<T> {
  const headers: Record<string, string> = { ...(init.headers as Record<string, string>) };
  if (init.body) headers['Content-Type'] = 'application/json';
  if (opts.teacher) {
    const pin = teacherSession.get();
    if (pin) headers['x-teacher-pin'] = pin;
  }
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  } catch {
    throw new Error('Không kết nối được máy chủ. Hãy kiểm tra mạng rồi thử lại.');
  }
  let data: any = null;
  try { data = await res.json(); } catch { /* không phải JSON (vd. trang 404 của host tĩnh) */ }
  if (!res.ok || !data || data.success === false) {
    if (res.status === 413) throw new ApiError('Game quá nặng (vượt giới hạn ~6MB). Hãy nén/giảm ảnh, âm thanh trong file HTML.', 413);
    if (res.status === 401) teacherSession.clear();
    throw new ApiError(
      data?.message || (res.status === 404 ? 'Máy chủ dữ liệu chưa được cài trên website này (thiếu Netlify Function).' : `Lỗi máy chủ (${res.status})`),
      res.status
    );
  }
  return data as T;
}

export const apiService = {
  // Nguồn dữ liệu của lần tải gần nhất, để giao diện cảnh báo khi chỉ có bản lưu tạm
  lastSource: 'server' as DataSource,

  // 1. Lấy toàn bộ game từ kho dùng chung
  async getGames(): Promise<GameItem[]> {
    try {
      const data = await request<{ games: GameItem[] }>('/games', {}, { teacher: true });
      if (Array.isArray(data.games)) {
        this.lastSource = 'server';
        // Lưu bản sao để xem khi mất mạng (thay thế hoàn toàn, tránh game "ma" đã bị xóa)
        dbService.replaceAll(data.games).catch(() => {});
        return withLocalFavs(data.games);
      }
    } catch (e) {
      console.warn('Máy chủ không phản hồi, dùng bản lưu tạm', e);
    }

    // Mất mạng: ưu tiên bản lưu gần nhất trên máy này, sau đó mới tới bộ game đóng gói
    const cached = await dbService.peekAll();
    if (cached.length > 0) {
      this.lastSource = 'cache';
      return withLocalFavs(cached);
    }
    this.lastSource = 'bundled';
    return withLocalFavs(bundledGamesData as GameItem[]);
  },

  // Lấy 1 game đầy đủ mã nguồn để chơi
  async getGame(id: string): Promise<GameItem> {
    const data = await request<{ game: GameItem }>(`/games/${encodeURIComponent(id)}`);
    return data.game;
  },

  // 2. Thêm game (cần PIN giáo viên)
  async createGame(game: GameItem): Promise<GameItem> {
    const data = await request<{ game: GameItem }>('/games', { method: 'POST', body: JSON.stringify(game) }, { teacher: true });
    dbService.saveGame(data.game).catch(() => {});
    return data.game;
  },

  // 3. Sửa game
  async updateGame(game: GameItem): Promise<GameItem> {
    const data = await request<{ game: GameItem }>(`/games/${encodeURIComponent(game.id)}`, { method: 'PUT', body: JSON.stringify(game) }, { teacher: true });
    dbService.saveGame(data.game).catch(() => {});
    return data.game;
  },

  // 4. Xóa game
  async deleteGame(id: string): Promise<void> {
    await request(`/games/${encodeURIComponent(id)}`, { method: 'DELETE' }, { teacher: true });
    dbService.deleteGame(id).catch(() => {});
  },

  // 5. Ghi nhận lượt chơi (không chặn việc chơi nếu lỗi)
  async recordPlay(id: string): Promise<{ playCount: number; totalPlays: number }> {
    try {
      const data = await request<{ playCount: number; totalPlays: number }>(`/games/${encodeURIComponent(id)}/play`, { method: 'POST' });
      return { playCount: data.playCount, totalPlays: data.totalPlays || 0 };
    } catch {
      return { playCount: 0, totalPlays: 0 };
    }
  },

  async recordVisit(): Promise<{ totalVisits: number; totalPlays: number }> {
    try {
      const data = await request<{ stats: { totalVisits: number; totalPlays: number } }>('/stats/visit', { method: 'POST' });
      return data.stats;
    } catch {
      return { totalVisits: 0, totalPlays: 0 };
    }
  },

  async getStats(): Promise<{ totalVisits: number; totalPlays: number }> {
    try {
      const data = await request<{ stats: { totalVisits: number; totalPlays: number } }>('/stats');
      return data.stats;
    } catch {
      return { totalVisits: 0, totalPlays: 0 };
    }
  },

  // 6. Yêu thích: lưu theo từng máy
  async toggleFavorite(id: string): Promise<boolean> {
    const favs = readFavs();
    const now = !favs.has(id);
    if (now) favs.add(id); else favs.delete(id);
    writeFavs(favs);
    return now;
  },

  // 7. Khôi phục bộ game mẫu
  async resetGames(): Promise<GameItem[]> {
    const data = await request<{ games: GameItem[] }>('/reset', { method: 'POST' }, { teacher: true });
    dbService.replaceAll(data.games).catch(() => {});
    return withLocalFavs(data.games);
  },

  // 8. Nhập game từ file sao lưu
  async importGames(games: GameItem[]): Promise<GameItem[]> {
    const data = await request<{ games: GameItem[] }>('/import', { method: 'POST', body: JSON.stringify({ games }) }, { teacher: true });
    dbService.replaceAll(data.games).catch(() => {});
    return withLocalFavs(data.games);
  },

  // 9. Xác thực PIN giáo viên (đúng thì giữ PIN trong phiên để gọi các thao tác ghi)
  async verifyTeacherPin(pin: string): Promise<boolean> {
    try {
      await request('/pin/verify', { method: 'POST', body: JSON.stringify({ pin }) });
      teacherSession.set(pin);
      return true;
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return false;
      throw e; // mất kết nối / thiếu backend: để giao diện báo lỗi rõ ràng
    }
  },

  // 10. Đổi PIN
  async changeTeacherPin(currentPin: string, newPin: string): Promise<boolean> {
    try {
      await request('/pin/change', { method: 'POST', body: JSON.stringify({ currentPin, newPin }) });
      teacherSession.set(newPin);
      return true;
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return false;
      throw e;
    }
  },

  // 11. Kiểm tra kết nối kho dùng chung (dùng cho bảng "Đồng bộ")
  async checkBackend(): Promise<{ ok: boolean; count: number; message: string }> {
    try {
      const data = await request<{ count: number }>('/health');
      return { ok: true, count: data.count, message: 'Đã kết nối kho dữ liệu dùng chung.' };
    } catch (e) {
      return { ok: false, count: 0, message: e instanceof Error ? e.message : 'Không kết nối được' };
    }
  }
};
