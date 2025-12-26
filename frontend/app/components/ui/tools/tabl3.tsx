// components/ui/TableSortable.tsx
"use client";

import React, { useMemo, useState } from "react";
import Pagination from "../table/Pagination";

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

  // ✅ Pagination props
  page?: number;
  limit?: number;
  totalItems?: number;
  onPageChange?: (page: number) => void;
}

export default function TableSortable<T extends RowObject = RowObject>({
  columns,
  data = [],
  serverSide = false,
  onSort,
  className = "",
  emptyState,
  // ✅ add these so you can use them below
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
        return colKey
          .split(".")
          .reduce((acc: any, part) => (acc ? acc[part] : undefined), row as any);
      }
      return (row as any)[colKey];
    };

    const copy = [...data];
    copy.sort((a, b) => {
      const va = getValue(a, key);
      const vb = getValue(b, key);

      const aIsNum = typeof va === "number";
      const bIsNum = typeof vb === "number";

      if (aIsNum && bIsNum) {
        return sort.order === "asc" ? va - vb : vb - va;
      }

      if (va == null && vb == null) return 0;
      if (va == null) return sort.order === "asc" ? -1 : 1;
      if (vb == null) return sort.order === "asc" ? 1 : -1;

      const aDate = new Date(va);
      const bDate = new Date(vb);
      if (!isNaN(aDate.getTime()) && !isNaN(bDate.getTime())) {
        return sort.order === "asc"
          ? aDate.getTime() - bDate.getTime()
          : bDate.getTime() - aDate.getTime();
      }

      const sa = String(va).toLowerCase();
      const sb = String(vb).toLowerCase();
      if (sa < sb) return sort.order === "asc" ? -1 : 1;
      if (sa > sb) return sort.order === "asc" ? 1 : -1;
      return 0;
    });

    return copy;
  }, [data, sort, serverSide]);

  const renderSortIcon = (colKey: string) => {
    if (sort.key !== colKey) return <span className="opacity-40 ml-2">⇅</span>;
    if (sort.order === "asc") return <span className="ml-2">▲</span>;
    if (sort.order === "desc") return <span className="ml-2">▼</span>;
    return null;
  };

  const rows = sortedData;

  return (
    <div className={`rounded-2xl border border-gray-200 overflow-hidden bg-gray-50 shadow-sm ${className}`}>
      <table className="w-full text-left text-sm text-gray-800">
        <thead className=" border-b border-gray-200 ">
          <tr>
            {columns.map((col, i) => {
              const key = String(col.key);
              return (
                <th
                  key={i}
                  // header cell
                  className={`px-4 py-3 font-semibold bg-sky-50 text-sky-800 uppercase text-xs tracking-wider ${col.className || ""}`}
                >
                  <div className="flex items-center gap-2">
                    <span>{col.label}</span>
                    {col.sortable ? (
                      <button
                        aria-label={`Sort by ${col.label}`}
                        onClick={() => toggleSort(key)}
                        className="inline-flex items-center text-xs text-gray-500 hover:text-gray-700"
                      >
                        {renderSortIcon(key)}
                      </button>
                    ) : null}
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="text-center  font-sans py-6">
                {emptyState ?? "No data"}
              </td>
            </tr> 
          ) : (
            rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                className="border-b border-gray-300 text-gray-700 text-xs tracking-wide last:border-none hover:bg-sky-100 transition-colors"
              >
                {columns.map((col, cIdx) => {
                  const key = String(col.key);
                  const value = col.accessor
                    ? col.accessor(row)
                    : key.includes(".")
                    ? key.split(".").reduce((acc: any, part) => (acc ? acc[part] : undefined), row as any)
                    : (row as any)[key];

                  return (
                    <td key={cIdx} className={`px-4 py-3 align-top ${col.className || ""}`}>
                      {col.render ? col.render(value, row) : <span>{value ?? "-"}</span>}
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* ✅ Pagination section */}
      {onPageChange && totalItems && limit ? (
        <div className="px-4 pb-4">
          <Pagination
            page={page ?? 1}
            totalPages={Math.ceil(totalItems / limit)}
            onPageChange={onPageChange}
          />
        </div>
      ) : null}
    </div>
  );
}
