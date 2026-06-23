import { useState, useEffect, useCallback, useRef } from 'react';
import { getJobStatus, getJobResult } from '../utils/api';

const POLL_INTERVAL = 3000; // 3 seconds

export function useJobPoller(jobId) {
  const [status, setStatus] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [isPolling, setIsPolling] = useState(false);
  const intervalRef = useRef(null);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsPolling(false);
  }, []);

  const fetchStatus = useCallback(async () => {
    if (!jobId) return;
    try {
      const data = await getJobStatus(jobId);
      setStatus(data);

      if (data.status === 'completed') {
        stopPolling();
        const resultData = await getJobResult(jobId);
        setResult(resultData);
      } else if (data.status === 'failed') {
        stopPolling();
        setError(data.message || 'Analysis failed');
      }
    } catch (err) {
      setError(err.message);
      stopPolling();
    }
  }, [jobId, stopPolling]);

  useEffect(() => {
    if (!jobId) return;
    setIsPolling(true);
    setStatus(null);
    setResult(null);
    setError(null);

    fetchStatus();
    intervalRef.current = setInterval(fetchStatus, POLL_INTERVAL);

    return () => stopPolling();
  }, [jobId, fetchStatus, stopPolling]);

  return { status, result, error, isPolling, stopPolling };
}
