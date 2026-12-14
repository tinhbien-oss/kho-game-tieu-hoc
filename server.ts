import { generateGameHtml, aiConfigured } from './netlify/lib/ai.mts';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { INITIAL_GAMES } from './src/data/initialGames';
import { GameItem } from './src/types/game';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Ensure data directory exists
const DATA_DIR = path.resolve(__dirname, 'data');
const GAMES_FILE = path.resolve(DATA_DIR, 'games.json');
const CONFIG_FILE = path.resolve(DATA_DIR, 'config.json');
const STATS_FILE = path.resolve(DATA_DIR, 'stats.json');
const BUNDLED_FILE = path.resolve(__dirname, 'src', 'data', 'bundledGames.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Global Hub Stats (Total visits and Total game plays)
interface HubStats {
  totalVisits: number;
  totalPlays: number;
}

function loadStats(initialGames: GameItem[]): HubStats {
  try {
    if (fs.existsSync(STATS_FILE)) {
      const content = fs.readFileSync(STATS_FILE, 'utf-8');
      const parsed = JSON.parse(content);
      if (typeof parsed.totalVisits === 'number' && typeof parsed.totalPlays === 'number') {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Error reading stats file', e);
  }
  const initialTotalPlays = initialGames.reduce((acc, curr) => acc + (curr.playCount || 0), 0);
  const defaultStats: HubStats = {
    totalVisits: 1420,
    totalPlays: initialTotalPlays
  };
  saveStats(defaultStats);
  return defaultStats;
}

function saveStats(stats: HubStats) {
  try {
    fs.writeFileSync(STATS_FILE, JSON.stringify(stats, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error saving stats file', e);
  }
}

// Initialize config (Teacher PIN)
interface AppConfig {
  teacherPin: string;
}

function loadConfig(): AppConfig {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const content = fs.readFileSync(CONFIG_FILE, 'utf-8');
      return JSON.parse(content);
    }
  } catch (e) {
    console.error('Error reading config file', e);
  }
  const defaultConfig: AppConfig = { teacherPin: '1234' };
  saveConfig(defaultConfig);
  return defaultConfig;
}

function saveConfig(config: AppConfig) {
  try {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error saving config file', e);
  }
}

// Initialize Games store
function loadGames(): GameItem[] {
  try {
    if (fs.existsSync(GAMES_FILE)) {
      const content = fs.readFileSync(GAMES_FILE, 'utf-8');
      const list = JSON.parse(content);
      if (Array.isArray(list) && list.length > 0) {
        return list;
      }
    }
  } catch (e) {
    console.error('Error reading games file', e);
  }
  // Fallback to INITIAL_GAMES
  saveGames(INITIAL_GAMES);
  return [...INITIAL_GAMES];
}

function saveGames(games: GameItem[]) {
  try {
    fs.writeFileSync(GAMES_FILE, JSON.stringify(games, null, 2), 'utf-8');
    // Also sync to bundledGames.json so git tracked source code always has the latest games
    try {
      fs.writeFileSync(BUNDLED_FILE, JSON.stringify(games, null, 2), 'utf-8');
    } catch (e2) {
      console.warn('Could not write to bundledGames.json', e2);
    }
  } catch (e) {
    console.error('Error saving games file', e);
  }
}

// In-memory cache synced with disk
let gamesCache: GameItem[] = loadGames();
let configCache: AppConfig = loadConfig();
let statsCache: HubStats = loadStats(gamesCache);

// Middleware: JSON parser with generous limit for full HTML5 games
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Thao tác ghi cần PIN giáo viên (header x-teacher-pin), giống bản chạy trên Netlify
const requireTeacher: express.RequestHandler = (req, res, next) => {
  if (req.header('x-teacher-pin') === configCache.teacherPin) {
    next();
    return;
  }
  res.status(401).json({ success: false, message: 'Cần mở khóa Chế độ Giáo viên (nhập mã PIN) để thực hiện thao tác này' });
};

// --- AI tạo game (bản chạy cục bộ; trên Netlify dùng netlify/functions/generate-background.mts) ---
const aiJobsLocal = new Map<string, Record<string, unknown>>();

app.get('/api/ai/status', (_req, res) => {
  const provider = aiConfigured(process.env as Record<string, string | undefined>);
  res.json({ success: true, configured: !!provider, provider });
});

app.post('/.netlify/functions/generate-background', requireTeacher, (req, res) => {
  const jobId = String(req.body?.jobId ?? '');
  if (!/^[\w-]{8,64}$/.test(jobId)) {
    res.status(400).json({ success: false, message: 'Mã công việc không hợp lệ' });
    return;
  }
  aiJobsLocal.set(jobId, { status: 'running' });
  generateGameHtml(req.body, process.env as Record<string, string | undefined>)
    .then((r) => aiJobsLocal.set(jobId, { status: 'done', ...r }))
    .catch((e) => aiJobsLocal.set(jobId, { status: 'error', message: e instanceof Error ? e.message : 'Không tạo được game' }));
  res.status(202).end();
});

app.get('/api/ai/jobs/:id', requireTeacher, (req, res) => {
  const job = aiJobsLocal.get(req.params.id);
  if (!job) {
    res.json({ success: true, status: 'pending' });
    return;
  }
  if (job.status !== 'running') aiJobsLocal.delete(req.params.id);
  res.json({ success: true, ...job });
});

// --- REST API ENDPOINTS ---

// 1. Get all games
app.get('/api/games', (_req, res) => {
  res.json({ success: true, games: gamesCache });
});

// 2. Get single game
app.get('/api/games/:id', (req, res) => {
  const game = gamesCache.find((g) => g.id === req.params.id);
  if (!game) {
    res.status(404).json({ success: false, message: 'Không tìm thấy trò chơi' });
    return;
  }
  res.json({ success: true, game });
});

// 3. Create new game
app.post('/api/games', requireTeacher, (req, res) => {
  const incoming = req.body as Partial<GameItem>;
  if (!incoming.title || !incoming.htmlCode) {
    res.status(400).json({ success: false, message: 'Thiếu tên trò chơi hoặc mã nguồn HTML' });
    return;
  }

  const newGame: GameItem = {
    id: incoming.id || 'game-' + Date.now(),
    title: incoming.title.trim(),
    subject: incoming.subject || 'Toán',
    grade: incoming.grade || 'Lớp 1',
    author: incoming.author?.trim() || 'Giáo viên',
    description: incoming.description?.trim() || '',
    instructions: incoming.instructions?.trim() || '',
    htmlCode: incoming.htmlCode,
    playCount: 0,
    isFavorite: false,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isBuiltIn: false
  };

  gamesCache.unshift(newGame);
  saveGames(gamesCache);
  res.status(201).json({ success: true, game: newGame });
});

// 4. Update existing game
app.put('/api/games/:id', requireTeacher, (req, res) => {
  const { id } = req.params;
  const idx = gamesCache.findIndex((g) => g.id === id);
  if (idx === -1) {
    res.status(404).json({ success: false, message: 'Không tìm thấy trò chơi để cập nhật' });
    return;
  }

  const incoming = req.body as Partial<GameItem>;
  gamesCache[idx] = {
    ...gamesCache[idx],
    ...incoming,
    id,
    updatedAt: Date.now()
  };

  saveGames(gamesCache);
  res.json({ success: true, game: gamesCache[idx] });
});

// 5. Delete game
app.delete('/api/games/:id', requireTeacher, (req, res) => {
  const { id } = req.params;
  const initialLen = gamesCache.length;
  gamesCache = gamesCache.filter((g) => g.id !== id);
  if (gamesCache.length === initialLen) {
    res.status(404).json({ success: false, message: 'Không tìm thấy trò chơi để xóa' });
    return;
  }

  saveGames(gamesCache);
  res.json({ success: true, message: 'Đã xóa trò chơi thành công' });
});

// 6. Increment play count (when player clicks Play or opens game)
app.post('/api/games/:id/play', (req, res) => {
  const game = gamesCache.find((g) => g.id === req.params.id);
  if (!game) {
    res.status(404).json({ success: false, message: 'Không tìm thấy trò chơi' });
    return;
  }
  game.playCount = (game.playCount || 0) + 1;
  statsCache.totalPlays = (statsCache.totalPlays || 0) + 1;
  saveGames(gamesCache);
  saveStats(statsCache);
  res.json({
    success: true,
    playCount: game.playCount,
    totalPlays: statsCache.totalPlays,
    stats: statsCache
  });
});

// 6b. Get Hub Stats
app.get('/api/stats', (_req, res) => {
  res.json({ success: true, stats: statsCache });
});

// 6c. Record visit count (when page is opened/visited)
app.post('/api/stats/visit', (_req, res) => {
  statsCache.totalVisits = (statsCache.totalVisits || 0) + 1;
  saveStats(statsCache);
  res.json({ success: true, stats: statsCache });
});

// 7. Toggle favorite
app.post('/api/games/:id/fav', (req, res) => {
  const game = gamesCache.find((g) => g.id === req.params.id);
  if (!game) {
    res.status(404).json({ success: false, message: 'Không tìm thấy trò chơi' });
    return;
  }
  game.isFavorite = !game.isFavorite;
  saveGames(gamesCache);
  res.json({ success: true, isFavorite: game.isFavorite });
});

// 7b. Explicit 1-click sync to bundled source file for Netlify/Git builds
app.post('/api/sync-to-source', (_req, res) => {
  try {
    fs.writeFileSync(BUNDLED_FILE, JSON.stringify(gamesCache, null, 2), 'utf-8');
    res.json({ success: true, count: gamesCache.length, message: 'Đã ghi đồng bộ thành công vào src/data/bundledGames.json' });
  } catch (err) {
    console.error('Error syncing to bundledGames.json', err);
    res.status(500).json({ success: false, message: 'Lỗi ghi tệp bundledGames.json' });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ success: true, count: gamesCache.length, backend: 'express-local' });
});

// 8. Reset to default demo games
app.post('/api/reset', requireTeacher, (_req, res) => {
  gamesCache = [...INITIAL_GAMES];
  saveGames(gamesCache);
  res.json({ success: true, games: gamesCache });
});

// 9. Import games batch
app.post('/api/import', requireTeacher, (req, res) => {
  const incoming = req.body;
  const list: GameItem[] = Array.isArray(incoming) ? incoming : incoming.games;
  if (!Array.isArray(list)) {
    res.status(400).json({ success: false, message: 'Định dạng dữ liệu không hợp lệ' });
    return;
  }

  let count = 0;
  for (const item of list) {
    if (item.title && item.htmlCode) {
      const existingIdx = gamesCache.findIndex((g) => g.id === item.id);
      if (existingIdx >= 0) {
        gamesCache[existingIdx] = { ...item, updatedAt: Date.now() };
      } else {
        gamesCache.unshift({
          ...item,
          id: item.id || 'game-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5),
          updatedAt: Date.now()
        });
      }
      count++;
    }
  }

  saveGames(gamesCache);
  res.json({ success: true, count, games: gamesCache });
});

// 10. Verify Teacher PIN
app.post('/api/pin/verify', (req, res) => {
  const { pin } = req.body;
  if (!pin) {
    res.status(400).json({ success: false, message: 'Chưa nhập mã PIN' });
    return;
  }
  if (pin === configCache.teacherPin) {
    res.json({ success: true, message: 'Xác thực thành công' });
  } else {
    res.status(401).json({ success: false, message: 'Mã PIN giáo viên không chính xác' });
  }
});

// 11. Change Teacher PIN
app.post('/api/pin/change', (req, res) => {
  const { currentPin, newPin } = req.body;
  if (currentPin !== configCache.teacherPin) {
    res.status(401).json({ success: false, message: 'Mã PIN hiện tại không đúng' });
    return;
  }
  if (!newPin || String(newPin).length < 6 || newPin === currentPin || newPin === '1234' || /^(.)\1+$/.test(newPin)) {
    res.status(400).json({ success: false, message: 'Mã PIN mới phải có ít nhất 6 ký tự, khác PIN cũ và không quá dễ đoán' });
    return;
  }
  configCache.teacherPin = newPin;
  saveConfig(configCache);
  res.json({ success: true, message: 'Đã đổi mã PIN giáo viên thành công' });
});

// --- FRONTEND INTEGRATION (Vite Middleware in Dev / Static in Prod) ---
async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
