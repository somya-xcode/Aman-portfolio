import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { initialContent } from '@aman/content/portfolio';

const Portfolio = createContext(null);
export function PortfolioProvider({ children }) {
  const [state, setState] = useState({ ...initialContent, loading: true });
  const refresh = useCallback(async (signal) => {
    const response = await fetch('/api/content', { signal });
    if (!response.ok) throw new Error('Catalog unavailable.');
    const { data } = await response.json();
    setState({ ...data, loading: false });
    return data;
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    refresh(controller.signal).catch(() => {
      if (!controller.signal.aborted) setState({ ...initialContent, loading: false });
    });
    return () => controller.abort();
  }, [refresh]);
  return <Portfolio.Provider value={{ ...state, refresh }}>{children}</Portfolio.Provider>;
}
export const usePortfolio = () => useContext(Portfolio);
