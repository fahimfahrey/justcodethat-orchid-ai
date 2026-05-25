import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

const DB_NAME = 'JustCodeThat_OrchidDB';
const DB_VERSION = 3;
const LOGS_STORE = 'plantLogs';
const ANALYSES_STORE = 'aiAnalyses';
const SETTINGS_STORE = 'settings';
const SETTINGS_KEY = 1;

export interface PlantLog {
  id?: number;
  plantName: string;
  date: string;
  type: string;
  notes?: string;
}

export interface AiAnalysisRecord {
  id?: number;
  log: string;
  healthScore: number;
  nextWateringDays: number;
  advice: string;
  createdAt: string;
}

export interface Settings {
  id: typeof SETTINGS_KEY;
  displayName: string;
  email: string;
  timezone: string;
  units: string;
  notificationCadence: string;
  dataExport: string;
}

export const DEFAULT_SETTINGS: Settings = {
  id: SETTINGS_KEY,
  displayName: 'Muhammad Fahim',
  email: 'muhammad.fahim@epiphytica.house',
  timezone: 'Asia/Dhaka · UTC+06',
  units: 'Metric · °C · mm',
  notificationCadence: 'Twice daily · 07:00, 18:00',
  dataExport: 'CSV · JSON · iCal',
};

interface OrchidDBSchema extends DBSchema {
  [LOGS_STORE]: {
    key: number;
    value: PlantLog;
    indexes: { 'by-date': string; 'by-plant': string };
  };
  [ANALYSES_STORE]: {
    key: number;
    value: AiAnalysisRecord;
    indexes: { 'by-created': string };
  };
  [SETTINGS_STORE]: {
    key: number;
    value: Settings;
  };
}

let dbPromise: Promise<IDBPDatabase<OrchidDBSchema>> | null = null;

function getDB(): Promise<IDBPDatabase<OrchidDBSchema>> {
  if (typeof window === 'undefined') {
    throw new Error('IndexedDB is only available in the browser');
  }
  if (!dbPromise) {
    dbPromise = openDB<OrchidDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          const store = db.createObjectStore(LOGS_STORE, {
            keyPath: 'id',
            autoIncrement: true,
          });
          store.createIndex('by-date', 'date');
          store.createIndex('by-plant', 'plantName');
        }
        if (oldVersion < 2) {
          const store = db.createObjectStore(ANALYSES_STORE, {
            keyPath: 'id',
            autoIncrement: true,
          });
          store.createIndex('by-created', 'createdAt');
        }
        if (oldVersion < 3) {
          db.createObjectStore(SETTINGS_STORE, { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

export async function savePlantLog(log: PlantLog): Promise<number> {
  const db = await getDB();
  return db.put(LOGS_STORE, log);
}

export async function getAllPlantLogs(): Promise<PlantLog[]> {
  const db = await getDB();
  return db.getAll(LOGS_STORE);
}

export async function deletePlantLog(id: number): Promise<void> {
  const db = await getDB();
  return db.delete(LOGS_STORE, id);
}

export async function saveAiAnalysis(
  record: AiAnalysisRecord,
): Promise<number> {
  const db = await getDB();
  return db.put(ANALYSES_STORE, record);
}

export async function getAllAiAnalyses(): Promise<AiAnalysisRecord[]> {
  const db = await getDB();
  return db.getAll(ANALYSES_STORE);
}

export async function deleteAiAnalysis(id: number): Promise<void> {
  const db = await getDB();
  return db.delete(ANALYSES_STORE, id);
}

export async function getSettings(): Promise<Settings> {
  const db = await getDB();
  const existing = await db.get(SETTINGS_STORE, SETTINGS_KEY);
  if (existing) return existing;
  await db.put(SETTINGS_STORE, DEFAULT_SETTINGS);
  return DEFAULT_SETTINGS;
}

export async function saveSettings(
  partial: Partial<Omit<Settings, 'id'>>,
): Promise<Settings> {
  const db = await getDB();
  const current = (await db.get(SETTINGS_STORE, SETTINGS_KEY)) ?? DEFAULT_SETTINGS;
  const next: Settings = { ...current, ...partial, id: SETTINGS_KEY };
  await db.put(SETTINGS_STORE, next);
  return next;
}
