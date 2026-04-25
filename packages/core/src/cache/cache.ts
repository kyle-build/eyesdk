import { deepCopy } from "../utils/utils.js";

const cache: unknown[] = [];

export function getCache<T = unknown[]>(): T {
  return deepCopy(cache) as any;
}

export function addCache(data: unknown): void {
  cache.push(data);
}

export function clearCache(): void {
  cache.length = 0;
}

