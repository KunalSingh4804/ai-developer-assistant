import { useState, useEffect } from 'react';
import api from '../lib/api';

export function useFetch(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const result = await fetcher();
        if (!cancelled) setData(result);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  const refetch = async () => {
    setLoading(true);
    try {
      const result = await fetcher();
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, refetch };
}

export function useDashboardStats() {
  return useFetch(() => api.getStats());
}

export function useActivity() {
  return useFetch(() => api.getActivity());
}

export function useInsights() {
  return useFetch(() => api.getInsights());
}

export function useRepos() {
  return useFetch(() => api.getRepos());
}

export function useReports() {
  return useFetch(() => api.getReports());
}

export function useTasks() {
  return useFetch(() => api.getTasks());
}

export function useNotes() {
  return useFetch(() => api.getNotes());
}

export function useTeam() {
  return useFetch(() => api.getTeam());
}

export function useNotifications() {
  return useFetch(() => api.getNotifications());
}
