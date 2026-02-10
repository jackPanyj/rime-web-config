'use client';

import useSWR from 'swr';
import { useEffect, useCallback } from 'react';
import { useConfigStore } from '@/stores/config-store';

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function useConfig(basename: string) {
  const {
    baseConfig,
    customPatch,
    loadConfig,
    updatePatch,
    removePatchKey,
    replacePatch,
    markSaved,
    setLoading,
    setError,
    isDirty,
    reset,
    isLoading,
    error,
  } = useConfigStore();

  const { data, isValidating, mutate } = useSWR(
    basename ? `/api/config/${basename}` : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  useEffect(() => {
    if (data?.success && data.data) {
      loadConfig(data.data.base || {}, data.data.customPatch || {});
    } else if (data && !data.success) {
      setError(data.error || 'Failed to load config');
    }
  }, [data, loadConfig, setError]);

  useEffect(() => {
    setLoading(isValidating);
  }, [isValidating, setLoading]);

  const save = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/config/${basename}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patch: customPatch }),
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
  }, [basename, customPatch, markSaved, setError, setLoading]);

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
    baseConfig,
    customPatch,
    isLoading: isLoading || isValidating,
    error,
    isDirty,
    updatePatch,
    removePatchKey,
    replacePatch,
    save,
    deploy,
    saveAndDeploy,
    reset,
    refresh: mutate,
  };
}
