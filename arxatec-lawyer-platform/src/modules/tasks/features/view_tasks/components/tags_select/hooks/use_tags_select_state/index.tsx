import { useState } from "react";

export interface UseTagsSelectStateParams {
  value?: string[];
  defaultValue?: string[];
  onChange?: (ids: string[]) => void;
}

export function useTagsSelectState({
  value,
  defaultValue = [],
  onChange,
}: UseTagsSelectStateParams) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [internalValue, setInternalValue] = useState<string[]>(defaultValue);

  const selectedIds = value ?? internalValue;

  const setSelectedIds = (next: string[]) => {
    if (value === undefined) setInternalValue(next);
    onChange?.(next);
  };

  const normalizedSearch = search.trim().toLowerCase();

  return {
    open,
    setOpen,
    search,
    setSearch,
    selectedIds,
    setSelectedIds,
    normalizedSearch,
  };
}
