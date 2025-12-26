"use client";

import React from "react";
import { ColumnDef } from "./TableSortable";
export type RowObject = Record<string, any>;
interface Props<T extends RowObject = RowObject> {
  columns: ColumnDef<T>[];
  sortKey: string | null;
  sortOrder: "asc" | "desc" | null;
  onToggleSort: (key: string) => void;
}

export default function TableHeader<T>({ columns, sortKey, sortOrder, onToggleSort }: Props<T>) {
  const renderSortIcon = (colKey: string) => {
    if (sortKey !== colKey) return <span className="opacity-40 ml-1">⇅</span>;
    if (sortOrder === "asc") return <span className="ml-1">▲</span>;
    if (sortOrder === "desc") return <span className="ml-1">▼</span>;
    return null;
  };

  return (
    <thead className="border-b border-gray-200">
      <tr>
        {columns.map((col, i) => {
          const key = String(col.key);
          return (
            <th
              key={i}
              className={`px-4 py-3 font-semibold bg-sky-50 text-sky-800 uppercase text-xs tracking-wider ${col.className || ""}`}
            >
              <div className="flex items-center gap-2">
                <span>{col.label}</span>
                {col.sortable && (
                  <button
                    onClick={() => onToggleSort(key)}
                    className="inline-flex items-center text-xs text-gray-500 hover:text-gray-700"
                  >
                    {renderSortIcon(key)}
                  </button>
                )}
              </div>
            </th>
          );
        })}
      </tr>
    </thead>
  );
}
