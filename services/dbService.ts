import { openDB, DBSchema } from 'idb';
import type { CorpusFile } from '../types';

// THIS FILE IS NO LONGER IN USE.
// All data persistence is now handled by services/firebaseService.ts

const DB_NAME = 'rpg-assistant-db';
const DB_VERSION = 1;
const STORE_NAME = 'corpus-files';

interface RpgAssistantDB extends DBSchema {
  [STORE_NAME]: {
    key: string;
    value: CorpusFile;
  };
}

const dbPromise = openDB<RpgAssistantDB>(DB_NAME, DB_VERSION, {
  upgrade(db) {
    db.createObjectStore(STORE_NAME, { keyPath: 'id' });
  },
});

export const addFile = async (file: CorpusFile) => {
  return (await dbPromise).put(STORE_NAME, file);
};

export const getAllFiles = async (): Promise<CorpusFile[]> => {
  return (await dbPromise).getAll(STORE_NAME);
};

export const deleteFile = async (id: string) => {
  return (await dbPromise).delete(STORE_NAME, id);
};