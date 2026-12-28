import { useCallback, useEffect, useState } from 'react';
import api from '../lib/api';
export function useApi(path, params = {}) {
  const [data, setData] = useState(null), [loading, setLoading] = useState(true), [error, setError] = useState('');
  const refresh = useCallback(async () => {
    setLoading(true); setError('');
    try { const response = await api.get(path, { params }); setData(response.data); }
    catch (e) { setError(e.response?.data?.message || 'Could not load this information.'); }
    finally { setLoading(false); }
  }, [path, JSON.stringify(params)]);
  useEffect(() => { refresh(); }, [refresh]);
  return { data, loading, error, refresh, setData };
}
