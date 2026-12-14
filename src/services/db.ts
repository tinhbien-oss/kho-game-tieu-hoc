import { GameItem } from '../types/game';
import { INITIAL_GAMES } from '../data/initialGames';

const DB_NAME = 'KhoGameHocTapDB';
const DB_VERSION = 1;
const STORE_NAME = 'games';
const LOCAL_STORAGE_KEY = 'kho_game_hoc_tap_games_v1';

class DatabaseService {
  private db: IDBDatabase | null = null;
  private isIndexedDBAvailable = true;

  constructor() {
    try {
      if (!window.indexedDB) {
        this.isIndexedDBAvailable = false;
      }
    } catch {
      this.isIndexedDBAvailable = false;
    }
  }

  private async openDB(): Promise<IDBDatabase> {
    if (this.db) return this.db;

    if (!this.isIndexedDBAvailable) {
      throw new Error('IndexedDB not supported or accessible');
    }

    return new Promise((resolve, reject) => {
      try {
        const request = window.indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
          const db = (event.target as IDBOpenDBRequest).result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
            store.createIndex('subject', 'subject', { unique: false });
            store.createIndex('grade', 'grade', { unique: false });
            store.createIndex('createdAt', 'createdAt', { unique: false });
          }
        };

        request.onsuccess = () => {
          this.db = request.result;
          resolve(this.db);
        };

        request.onerror = () => {
          this.isIndexedDBAvailable = false;
          reject(request.error);
        };
      } catch (err) {
        this.isIndexedDBAvailable = false;
        reject(err);
      }
    });
  }

  // Fallback storage using localStorage
  private getFromLocalStorage(): GameItem[] {
    try {
      const data = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.warn('Could not read from localStorage', e);
    }
    return [...INITIAL_GAMES];
  }

  private saveToLocalStorage(games: GameItem[]): void {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(games));
    } catch (e) {
      console.error('Could not save to localStorage', e);
    }
  }

  async getAllGames(): Promise<GameItem[]> {
    try {
      const db = await this.openDB();
      return new Promise((resolve) => {
        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.getAll();

        request.onsuccess = async () => {
          const results: GameItem[] = request.result || [];
          if (results.length === 0) {
            // Seed initial demo games
            await this.seedInitialGames();
            resolve([...INITIAL_GAMES]);
          } else {
            resolve(results);
          }
        };

        request.onerror = () => {
          resolve(this.getFromLocalStorage());
        };
      });
    } catch {
      // Fallback
      const local = this.getFromLocalStorage();
      if (!local || local.length === 0) {
        this.saveToLocalStorage(INITIAL_GAMES);
        return [...INITIAL_GAMES];
      }
      return local;
    }
  }


  // Đọc bản lưu tạm trên máy này, KHÔNG tự nạp game mẫu khi rỗng
  async peekAll(): Promise<GameItem[]> {
    try {
      const db = await this.openDB();
      return await new Promise<GameItem[]>((resolve) => {
        const req = db.transaction([STORE_NAME], 'readonly').objectStore(STORE_NAME).getAll();
        req.onsuccess = () => resolve((req.result as GameItem[]) || []);
        req.onerror = () => resolve([]);
      });
    } catch {
      try {
        const data = localStorage.getItem(LOCAL_STORAGE_KEY);
        return data ? JSON.parse(data) : [];
      } catch {
        return [];
      }
    }
  }

  // Thay toàn bộ bản lưu tạm bằng danh sách mới từ máy chủ
  async replaceAll(games: GameItem[]): Promise<void> {
    try {
      const db = await this.openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction([STORE_NAME], 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.clear();
        for (const g of games) store.put(g);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      this.saveToLocalStorage(games);
    }
  }

  async seedInitialGames(): Promise<void> {
    try {
      const db = await this.openDB();
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      for (const game of INITIAL_GAMES) {
        store.put(game);
      }
    } catch {
      this.saveToLocalStorage(INITIAL_GAMES);
    }
  }

  async getGame(id: string): Promise<GameItem | null> {
    try {
      const db = await this.openDB();
      return new Promise((resolve) => {
        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get(id);

        request.onsuccess = () => {
          resolve(request.result || null);
        };
        request.onerror = () => {
          const list = this.getFromLocalStorage();
          resolve(list.find((g) => g.id === id) || null);
        };
      });
    } catch {
      const list = this.getFromLocalStorage();
      return list.find((g) => g.id === id) || null;
    }
  }

  async saveGame(game: GameItem): Promise<void> {
    try {
      const db = await this.openDB();
      await new Promise<void>((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.put(game);

        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    } catch {
      const list = this.getFromLocalStorage();
      const idx = list.findIndex((g) => g.id === game.id);
      if (idx >= 0) {
        list[idx] = game;
      } else {
        list.unshift(game);
      }
      this.saveToLocalStorage(list);
    }
  }

  async deleteGame(id: string): Promise<void> {
    try {
      const db = await this.openDB();
      await new Promise<void>((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.delete(id);

        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    } catch {
      const list = this.getFromLocalStorage().filter((g) => g.id !== id);
      this.saveToLocalStorage(list);
    }
  }

  async incrementPlayCount(id: string): Promise<number> {
    const game = await this.getGame(id);
    if (!game) return 0;
    game.playCount = (game.playCount || 0) + 1;
    await this.saveGame(game);
    return game.playCount;
  }

  async toggleFavorite(id: string): Promise<boolean> {
    const game = await this.getGame(id);
    if (!game) return false;
    game.isFavorite = !game.isFavorite;
    await this.saveGame(game);
    return game.isFavorite;
  }

  async resetToDefaults(): Promise<GameItem[]> {
    try {
      const db = await this.openDB();
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      await store.clear();
      for (const game of INITIAL_GAMES) {
        store.put(game);
      }
    } catch {
      this.saveToLocalStorage(INITIAL_GAMES);
    }
    return [...INITIAL_GAMES];
  }

  async exportAllAsJSON(): Promise<string> {
    const games = await this.getAllGames();
    return JSON.stringify(
      {
        appName: 'Kho Game Học Tập Tiểu Học',
        version: '1.0',
        exportedAt: new Date().toISOString(),
        totalGames: games.length,
        games
      },
      null,
      2
    );
  }

  async importFromJSON(jsonText: string): Promise<number> {
    const parsed = JSON.parse(jsonText);
    const incoming: GameItem[] = Array.isArray(parsed) ? parsed : parsed.games;
    if (!Array.isArray(incoming)) {
      throw new Error('Định dạng tệp sao lưu không hợp lệ.');
    }

    let count = 0;
    for (const g of incoming) {
      if (g.id && g.title && g.htmlCode) {
        await this.saveGame({
          ...g,
          updatedAt: Date.now()
        });
        count++;
      }
    }
    return count;
  }
}

export const dbService = new DatabaseService();
