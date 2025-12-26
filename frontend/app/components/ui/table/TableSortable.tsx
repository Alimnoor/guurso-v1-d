"use client";

import React, { useMemo, useState } from "react";
import TableHeader from "./TableHeader";
import TableBody from "./TableBody";
import Pagination from "./Pagination";

export type RowObject = Record<string, any>;

export type ColumnDef<T extends RowObject = RowObject> = {
  key: keyof T | string;
  label: string;
  sortable?: boolean;
  className?: string;
  render?: (value: any, row: T) => React.ReactNode;
  accessor?: (row: T) => any;
};

type SortState = { key: string | null; order: "asc" | "desc" | null };

interface Props<T extends RowObject = RowObject> {
  columns: ColumnDef<T>[];
  data?: T[];
  serverSide?: boolean;
  onSort?: (key: string, order: "asc" | "desc" | null) => void;
  className?: string;
  emptyState?: React.ReactNode;

  page?: number;
  limit?: number;
  totalItems?: number;
  onPageChange?: (page: number) => void;
}

export default function TableSortable<T extends RowObject>({
  columns,
  data = [],
  serverSide = false,
  onSort,
  className = "",
  emptyState,
  page,
  limit,
  totalItems,
  onPageChange,
}: Props<T>) {
  const [sort, setSort] = useState<SortState>({ key: null, order: null });

  function toggleSort(key: string) {
    setSort((prev) => {
      let next: SortState;
      if (prev.key !== key) next = { key, order: "asc" };
      else if (prev.order === "asc") next = { key, order: "desc" };
      else next = { key: null, order: null };

      if (serverSide && onSort) onSort(next.key as string, next.order);
      return next;
    });
  }

  const sortedData = useMemo(() => {
    if (serverSide) return data;
    if (!sort.key || !sort.order) return data;

    const key = sort.key;

    const getValue = (row: T, colKey: string) => {
      if (colKey.includes(".")) {
        return colKey.split(".").reduce((acc: any, part) => (acc ? acc[part] : undefined), row as any);
      }
      return (row as any)[colKey];
    };

    return [...data].sort((a, b) => {
      const va = getValue(a, key!);
      const vb = getValue(b, key!);

      if (typeof va === "number" && typeof vb === "number")
        return sort.order === "asc" ? va - vb : vb - va;

      const aDate = new Date(va);
      const bDate = new Date(vb);
      if (!isNaN(aDate.getTime()) && !isNaN(bDate.getTime()))
        return sort.order === "asc" ? aDate.getTime() - bDate.getTime() : bDate.getTime() - aDate.getTime();

      return String(va ?? "").localeCompare(String(vb ?? ""), undefined, {
        sensitivity: "base",
        numeric: true,
      }) * (sort.order === "asc" ? 1 : -1);
    });
  }, [data, sort, serverSide]);

  return (
    <div className={`rounded-2xl border border-gray-200 overflow-hidden bg-gray-50 shadow-sm ${className}`}>
      <table className="w-full text-left text-sm text-gray-800">
        <TableHeader
          columns={columns}
          sortKey={sort.key}
          sortOrder={sort.order}
          onToggleSort={toggleSort}
        />
        <TableBody columns={columns} rows={sortedData} emptyState={emptyState} />
      </table>

      {onPageChange && totalItems && limit && (
        <div className="px-4 pb-4">
          <Pagination
            page={page ?? 1}
            totalPages={Math.ceil(totalItems / limit)}
            onPageChange={onPageChange}
          />
        </div>
      )}
    </div>
  );
}
