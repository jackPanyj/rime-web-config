'use client';

import useSWR from 'swr';
import { useEffect, useCallback } from 'react';
import { usePhrasesStore } from '@/stores/phrases-store';

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function usePhrases() {
  const {
    header,
    entries,
    loadPhrases,
    addEntry,
    updateEntry,
    removeEntry,
    searchQuery,
    setSearchQuery,
    markSaved,
    setLoading,
    setError,
    isDirty,
    reset,
    isLoading,
    error,
  } = usePhrasesStore();

  const { data, isValidating, mutate } = useSWR(
    '/api/phrases',
    fetcher,
    { revalidateOnFocus: false }
  );

  useEffect(() => {
    if (data?.success && data.data) {
      loadPhrases(data.data.header || '', data.data.entries || []);
    } else if (data && !data.success) {
      setError(data.error || 'Failed to load phrases');
    }
  }, [data, loadPhrases, setError]);

  useEffect(() => {
    setLoading(isValidating);
  }, [isValidating, setLoading]);

  const save = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/phrases', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          header,
          entries: entries.map(({ id: _id, ...rest }) => rest),
        }),
      });
      const result = await response.json();
      if (result.success) {
        markSaved();
        return true;
      } else {
        setError(result.error || 'Failed to save');
        return false;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
      return false;
    } finally {
      setLoading(false);
    }
  }, [header, entries, markSaved, setError, setLoading]);

  const deploy = useCallback(async () => {
    try {
      const response = await fetch('/api/deploy', { method: 'POST' });
      const result = await response.json();
      return result.data || { success: false, message: 'Deploy failed' };
    } catch (err) {
      return {
        success: false,
        message: err instanceof Error ? err.message : 'Deploy failed',
      };
    }
  }, []);

  const saveAndDeploy = useCallback(async () => {
    const saved = await save();
    if (saved) {
      return deploy();
    }
    return { success: false, message: 'Save failed, deploy skipped' };
  }, [save, deploy]);

  return {
    header,
    entries,
    isLoading: isLoading || isValidating,
    error,
    isDirty,
    addEntry,
    updateEntry,
    removeEntry,
    searchQuery,
    setSearchQuery,
    save,
    deploy,
    saveAndDeploy,
    reset,
    refresh: mutate,
  };
}
