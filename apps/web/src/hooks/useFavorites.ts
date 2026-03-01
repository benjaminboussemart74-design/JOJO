import { useState, useEffect, useCallback } from 'react';
import type { Favorite, JODocument } from '@jo/shared';

const STORAGE_KEY = 'jo-favorites';

export function useFavorites() {
  const [favorites, setFavorites] = useState<Favorite[]>([]);

  // Charger les favoris depuis localStorage au montage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setFavorites(JSON.parse(stored));
      } catch (e) {
        console.error('Error loading favorites:', e);
      }
    }
  }, []);

  // Sauvegarder dans localStorage à chaque changement
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  }, [favorites]);

  const addFavorite = useCallback((documentId: string, note?: string, tags?: string[]) => {
    setFavorites((prev) => {
      if (prev.some((f) => f.documentId === documentId)) {
        return prev;
      }
      return [
        ...prev,
        {
          documentId,
          addedAt: new Date().toISOString(),
          note,
          tags,
        },
      ];
    });
  }, []);

  const removeFavorite = useCallback((documentId: string) => {
    setFavorites((prev) => prev.filter((f) => f.documentId !== documentId));
  }, []);

  const isFavorite = useCallback(
    (documentId: string) => {
      return favorites.some((f) => f.documentId === documentId);
    },
    [favorites]
  );

  const updateFavorite = useCallback(
    (documentId: string, updates: Partial<Pick<Favorite, 'note' | 'tags'>>) => {
      setFavorites((prev) =>
        prev.map((f) =>
          f.documentId === documentId ? { ...f, ...updates } : f
        )
      );
    },
    []
  );

  const toggleFavorite = useCallback(
    (documentId: string) => {
      if (isFavorite(documentId)) {
        removeFavorite(documentId);
      } else {
        addFavorite(documentId);
      }
    },
    [isFavorite, addFavorite, removeFavorite]
  );

  return {
    favorites,
    addFavorite,
    removeFavorite,
    isFavorite,
    updateFavorite,
    toggleFavorite,
  };
}
