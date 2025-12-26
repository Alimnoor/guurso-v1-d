"use client";

import React from "react";
import { ColumnDef, RowObject } from "./TableSortable";

interface Props<T extends RowObject> {
  columns: ColumnDef<T>[];
  rows: T[];
  emptyState?: React.ReactNode;
}

export default function TableBody<T extends RowObject>({ columns, rows, emptyState }: Props<T>) {
  if (rows.length === 0) {
    return (
      <tbody>
        <tr>
          <td colSpan={columns.length} className="text-center font-sans py-6">
            {emptyState ?? "No data"}
          </td>
        </tr>
      </tbody>
    );
  }

  return (
    <tbody>
      {rows.map((row, rIdx) => (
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
      ))}
    </tbody>
  );
}
