import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

const DB_NAME = 'JustCodeThat_OrchidDB';
const DB_VERSION = 2;
const LOGS_STORE = 'plantLogs';
const ANALYSES_STORE = 'aiAnalyses';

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
