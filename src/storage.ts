import localforage from 'localforage';
import type { AppData } from './types';

const STORAGE_KEY = 'brooch-board-data';

localforage.config({
  name: 'brooch-board',
  storeName: 'brooch_store',
});

export async function loadData(): Promise<AppData> {
  try {
    const data = await localforage.getItem<AppData>(STORAGE_KEY);
    if (data) return data;
  } catch (e) {
    console.warn('Failed to load data from localForage', e);
  }
  return { styles: [], groups: [] };
}

export async function saveData(data: AppData): Promise<void> {
  try {
    await localforage.setItem(STORAGE_KEY, data);
  } catch (e) {
    console.warn('Failed to save data to localForage', e);
  }
}
