import { useState, useEffect, useCallback } from 'react';
import {
  TOOLS_CATALOG,
  TOOL_CATEGORIES,
  type ToolCatalogItem,
  type ToolCategoryMeta,
} from '../data/toolsCatalog';

export const RECENT_TOOLS_KEY = 'toolslist_recent_tool_ids';
export const FAVORITE_TOOLS_KEY = 'toolslist_favorite_tool_ids';
export const MAX_RECENT_TOOLS = 4;
export const PREFS_UPDATED_EVENT = 'toolslist:prefs-updated';

const VALID_TOOL_IDS = new Set(TOOLS_CATALOG.map((tool) => tool.id));
const TOOL_BY_ID = new Map(TOOLS_CATALOG.map((tool) => [tool.id, tool]));

export interface GroupedToolSearchResult {
  category: ToolCategoryMeta;
  tools: ToolCatalogItem[];
}

export interface StorageReader {
  getItem: (key: string) => string | null;
}

export interface StorageWriter extends StorageReader {
  setItem: (key: string, value: string) => void;
}

function getDefaultStorage(): StorageWriter | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function parseValidatedIdList(raw: string | null, maxItems?: number): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const result: string[] = [];
    for (const entry of parsed) {
      if (typeof entry === 'string' && VALID_TOOL_IDS.has(entry) && !seen.has(entry)) {
        seen.add(entry);
        result.push(entry);
        if (maxItems !== undefined && result.length >= maxItems) {
          break;
        }
      }
    }
    return result;
  } catch {
    return [];
  }
}

function notifyPrefsUpdated(): void {
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new CustomEvent(PREFS_UPDATED_EVENT));
  }
}

export function getRecentToolIds(storage?: StorageReader | null): string[] {
  const store = storage === undefined ? getDefaultStorage() : storage;
  if (!store) return [];
  try {
    return parseValidatedIdList(store.getItem(RECENT_TOOLS_KEY), MAX_RECENT_TOOLS);
  } catch {
    return [];
  }
}

export function recordRecentToolId(
  toolId: string,
  storage?: StorageWriter | null
): string[] {
  if (!VALID_TOOL_IDS.has(toolId)) {
    return getRecentToolIds(storage);
  }
  const store = storage === undefined ? getDefaultStorage() : storage;
  if (!store) return [toolId];

  const current = getRecentToolIds(store);
  const next = [toolId, ...current.filter((id) => id !== toolId)].slice(0, MAX_RECENT_TOOLS);
  try {
    store.setItem(RECENT_TOOLS_KEY, JSON.stringify(next));
    notifyPrefsUpdated();
  } catch {
    // Ignore storage quota/privacy mode errors
  }
  return next;
}

export function getFavoriteToolIds(storage?: StorageReader | null): string[] {
  const store = storage === undefined ? getDefaultStorage() : storage;
  if (!store) return [];
  try {
    return parseValidatedIdList(store.getItem(FAVORITE_TOOLS_KEY));
  } catch {
    return [];
  }
}

export function toggleFavoriteToolId(
  toolId: string,
  storage?: StorageWriter | null
): string[] {
  if (!VALID_TOOL_IDS.has(toolId)) {
    return getFavoriteToolIds(storage);
  }
  const store = storage === undefined ? getDefaultStorage() : storage;
  const current = getFavoriteToolIds(store);
  const exists = current.includes(toolId);
  const next = exists ? current.filter((id) => id !== toolId) : [toolId, ...current];

  if (store) {
    try {
      store.setItem(FAVORITE_TOOLS_KEY, JSON.stringify(next));
      notifyPrefsUpdated();
    } catch {
      // Ignore storage quota/privacy mode errors
    }
  }
  return next;
}

export function resolveToolsByIds(ids: string[]): ToolCatalogItem[] {
  const tools: ToolCatalogItem[] = [];
  for (const id of ids) {
    const tool = TOOL_BY_ID.get(id);
    if (tool) tools.push(tool);
  }
  return tools;
}

export function matchesToolQuery(tool: ToolCatalogItem, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  return (
    tool.name.toLowerCase().includes(normalized) ||
    tool.shortDesc.toLowerCase().includes(normalized) ||
    tool.categoryLabel.toLowerCase().includes(normalized) ||
    tool.keywords.some((kw) => kw.toLowerCase().includes(normalized))
  );
}

export function searchToolsGrouped(query: string): GroupedToolSearchResult[] {
  return TOOL_CATEGORIES.map((category) => ({
    category,
    tools: TOOLS_CATALOG.filter(
      (tool) => tool.categoryId === category.id && matchesToolQuery(tool, query)
    ),
  })).filter((group) => group.tools.length > 0);
}

export function useToolDiscoveryPrefs() {
  const [recentIds, setRecentIds] = useState<string[]>(() => getRecentToolIds());
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => getFavoriteToolIds());

  useEffect(() => {
    const sync = () => {
      setRecentIds(getRecentToolIds());
      setFavoriteIds(getFavoriteToolIds());
    };

    window.addEventListener(PREFS_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(PREFS_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const toggleFavorite = useCallback((toolId: string) => {
    const next = toggleFavoriteToolId(toolId);
    setFavoriteIds(next);
  }, []);

  const isFavorite = useCallback(
    (toolId: string) => favoriteIds.includes(toolId),
    [favoriteIds]
  );

  return {
    recentIds,
    favoriteIds,
    recentTools: resolveToolsByIds(recentIds),
    favoriteTools: resolveToolsByIds(favoriteIds),
    isFavorite,
    toggleFavorite,
  };
}
