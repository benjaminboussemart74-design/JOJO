import { useState, useEffect } from 'react';
import type { JOEdition, JODocument, ApiResponse } from '@jo/shared';

const API_BASE = '/api/jo';

async function fetchAPI<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`);
  const data: ApiResponse<T> = await response.json();
  if (!data.success) {
    throw new Error(data.error?.message || 'Erreur API');
  }
  return data.data as T;
}

export function useTodayEdition() {
  const [edition, setEdition] = useState<JOEdition | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAPI<JOEdition>('/today')
      .then(setEdition)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return { edition, loading, error };
}

export function useEditionByDate(date: string) {
  const [edition, setEdition] = useState<JOEdition | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    fetchAPI<JOEdition>(`/date/${date}`)
      .then(setEdition)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [date]);

  return { edition, loading, error };
}

export function useDocument(id: string) {
  const [document, setDocument] = useState<JODocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    fetchAPI<JODocument>(`/document/${id}`)
      .then(setDocument)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  return { document, loading, error };
}
