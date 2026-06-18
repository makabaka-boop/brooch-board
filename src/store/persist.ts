import localforage from "localforage";
import type { BoardState } from "@/types";

const STORAGE_KEY = "brooch-board:state";

localforage.config({
  name: "brooch-board",
  storeName: "board",
  description: "布艺胸针工坊看板持久化数据",
});

export async function loadState(): Promise<BoardState | null> {
  try {
    const value = await localforage.getItem<BoardState>(STORAGE_KEY);
    return value ?? null;
  } catch (err) {
    console.error("[brooch-board] load failed", err);
    return null;
  }
}

export async function saveState(state: BoardState): Promise<void> {
  try {
    await localforage.setItem(STORAGE_KEY, state);
  } catch (err) {
    console.error("[brooch-board] save failed", err);
  }
}

export async function clearState(): Promise<void> {
  try {
    await localforage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error("[brooch-board] clear failed", err);
  }
}
