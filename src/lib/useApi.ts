"use client";
import { useCallback, useEffect, useState } from "react";
import { ApiError, errorMessage, request, type Meta, type Query } from "./api";

interface State<T> {
  key: string | null;
  data?: T;
  meta?: Meta;
  error?: string;
  status?: number;
}

/**
 * Loads data from the API whenever the path or query changes.
 * Pass `null` as the path to wait (for example until the user is signed in).
 */
export function useApi<T>(path: string | null, query?: Query) {
  const key = path === null ? null : JSON.stringify([path, query ?? {}]);
  const [state, setState] = useState<State<T>>({ key: null });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (key === null) return;
    let stale = false; // ignore answers that arrive after the query changed
    const [p, q] = JSON.parse(key) as [string, Query];
    request<T>(p, { query: q }).then(
      ({ data, meta }) => {
        if (!stale) setState({ key, data, meta });
      },
      (err) => {
        if (!stale) setState({ key, error: errorMessage(err), status: err instanceof ApiError ? err.status : 0 });
      },
    );
    return () => {
      stale = true;
    };
  }, [key, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data: state.data, meta: state.meta, error: state.error, status: state.status, loading: state.key !== key, reload };
}
