import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

const DB_NAME = 'JustCodeThat_OrchidDB';
const DB_VERSION = 1;
const LOGS_STORE = 'plantLogs';

export interface PlantLog {
  id?: number;
  plantName: string;
  date: string;
  type: string;
  notes?: string;
}

interface OrchidDBSchema extends DBSchema {
  [LOGS_STORE]: {
    key: number;
    value: PlantLog;
    indexes: { 'by-date': string; 'by-plant': string };
  };
}

let dbPromise: Promise<IDBPDatabase<OrchidDBSchema>> | null = null;

function getDB(): Promise<IDBPDatabase<OrchidDBSchema>> {
  if (typeof window === 'undefined') {
    throw new Error('IndexedDB is only available in the browser');
  }
  if (!dbPromise) {
    dbPromise = openDB<OrchidDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(LOGS_STORE)) {
          const store = db.createObjectStore(LOGS_STORE, {
            keyPath: 'id',
            autoIncrement: true,
          });
          store.createIndex('by-date', 'date');
          store.createIndex('by-plant', 'plantName');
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
