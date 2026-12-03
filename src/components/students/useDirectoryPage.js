import { useEffect, useState } from "react";
import { extractPaginatedList, parseApiError } from "../../utils/errorUtils";

export const DIRECTORY_PAGE_SIZE = 20;

export function useDirectoryPage({ active, fetchPage, page, setPage, searching, year, errorMessage }) {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [revision, setRevision] = useState(0);
  const requestPage = searching ? 1 : page;

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        // Search covers related names and Arabic spelling variants across all pages.
        const params = { page_size: searching ? 200 : DIRECTORY_PAGE_SIZE };
        if (year) params.academic_year = year;
        let number = requestPage;
        let response = await fetchPage({ ...params, page: number }, signal);
        let batch = extractPaginatedList(response);
        const count = batch.count;
        let records = [...batch.results];
        while (searching && batch.next && batch.results.length && !signal.aborted) {
          number += 1;
          response = await fetchPage({ ...params, page: number }, signal);
          batch = extractPaginatedList(response);
          records.push(...batch.results);
        }
        if (signal.aborted) return;
        // Older endpoints can return the entire collection as an array.
        if (!searching && (Array.isArray(response) || Array.isArray(response.data))) {
          const start = (requestPage - 1) * DIRECTORY_PAGE_SIZE;
          records = records.slice(start, start + DIRECTORY_PAGE_SIZE);
        }
        setRows(records);
        setTotal(count);
        if (!searching && !records.length && requestPage > 1) setPage(requestPage - 1);
      } catch (err) {
        if (signal.aborted) return;
        setRows([]);
        if (!searching && requestPage > 1 && err.response?.status === 404) {
          setPage(requestPage - 1);
        } else {
          setError(parseApiError(err, errorMessage));
        }
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [active, fetchPage, requestPage, searching, year, revision, setPage, errorMessage]);

  return { rows, total, loading, error, refresh: () => setRevision(value => value + 1) };
}
