import { useCallback, useEffect, useState } from "react";
import type { UserStatusFilter } from "../types";

// Server-driven: this hook only holds the inputs. Searching waits 350ms after typing stops.
export function useUserFilters() {
  const [search, setSearchState] = useState("");
  const [debounced, setDebounced] = useState("");
  const [school, setSchoolState] = useState("");
  const [status, setStatusState] = useState<UserStatusFilter>("All");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const reset = useCallback(() => {
    setSearchState("");
    setDebounced("");
    setSchoolState("");
    setStatusState("All");
    setPage(1);
  }, []);

  return {
    search,
    setSearch: setSearchState,
    debouncedSearch: debounced,
    school,
    setSchool: (v: string) => { setSchoolState(v); setPage(1); },
    status,
    setStatus: (v: UserStatusFilter) => { setStatusState(v); setPage(1); },
    page,
    setPage,
    reset,
    hasFilters: Boolean(debounced.trim()) || Boolean(school) || status !== "All",
    // Changing this re-runs the row stagger animation
    pageKey: `${page}|${debounced}|${school}|${status}`,
  };
}