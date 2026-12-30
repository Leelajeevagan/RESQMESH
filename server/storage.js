// Persistent Emergency Events Database for RESQMESH
// Stores received real hardware emergency events to disk
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'emergencies.json');

class EmergencyStorage {
  constructor() {
    this.ensureDirectoryAndFile();
  }

  ensureDirectoryAndFile() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      if (!fs.existsSync(DB_FILE)) {
        // Initialize with empty array (no fake alerts in normal mode)
        fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2), 'utf-8');
      }
    } catch (err) {
      console.error('[STORAGE] Error initializing data directory:', err.message);
    }
  }

  getAll() {
    try {
      this.ensureDirectoryAndFile();
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(raw);
    } catch (err) {
      console.error('[STORAGE] Read error:', err.message);
      return [];
    }
  }

  getById(id) {
    const list = this.getAll();
    return list.find(e => e.id === id || e.requestId === id) || null;
  }

  saveEmergency(event) {
    try {
      const list = this.getAll();
      const nowMs = Date.now();
      const nowDate = new Date();
      const nowIso = nowDate.toISOString();
      const timeDisplay = nowDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });

      // Debounce rapid duplicate RF frames of the exact same button press (within 2500ms)
      const recentIndex = list.findIndex(e => {
        if (e.requestId !== event.requestId) return false;
        const msgTime = new Date(e.createdAt || e.timestamp).getTime();
        return (nowMs - msgTime) < 2500;
      });

      let savedEvent;
      if (recentIndex >= 0) {
        // Update the burst record with latest RSSI and rawPacket
        savedEvent = {
          ...list[recentIndex],
          ...event,
          id: list[recentIndex].id,
          createdAt: list[recentIndex].createdAt,
          timeDisplay: list[recentIndex].timeDisplay || timeDisplay,
          updatedAt: nowIso
        };
        list[recentIndex] = savedEvent;
      } else {
        // A NEW hardware emergency message
        const countForReq = list.filter(e => e.requestId === event.requestId).length;
        const uniqueId = `inc-hw-${event.requestId}-${nowMs}-${Math.floor(Math.random() * 1000)}`;

        savedEvent = {
          ...event,
          id: uniqueId,
          sequence: countForReq + 1,
          createdAt: nowIso,
          timestamp: nowIso,
          timeDisplay: timeDisplay,
          updatedAt: nowIso
        };
        list.unshift(savedEvent);
      }

      fs.writeFileSync(DB_FILE, JSON.stringify(list, null, 2), 'utf-8');
      return savedEvent;
    } catch (err) {
      console.error('[STORAGE] Save error:', err.message);
      return event;
    }
  }

  updateEmergency(id, updates) {
    try {
      const list = this.getAll();
      const index = list.findIndex(e => e.id === id);
      if (index === -1) return null;

      list[index] = {
        ...list[index],
        ...updates,
        updatedAt: new Date().toISOString()
      };

      fs.writeFileSync(DB_FILE, JSON.stringify(list, null, 2), 'utf-8');
      return list[index];
    } catch (err) {
      console.error('[STORAGE] Update error:', err.message);
      return null;
    }
  }

  clear() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2), 'utf-8');
      return true;
    } catch (err) {
      console.error('[STORAGE] Clear error:', err.message);
      return false;
    }
  }
}

export const storage = new EmergencyStorage();
