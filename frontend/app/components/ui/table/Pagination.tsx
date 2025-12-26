// components/ui/Pagination.tsx
"use client";

import React from "react";

interface Props {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ page, totalPages, onPageChange }: Props) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between mt-4 select-none">
      <button
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className={`px-3 py-1.5 rounded-md border text-sm ${
          page <= 1
            ? "text-gray-400 border-gray-200 cursor-not-allowed"
            : "text-gray-700 border-gray-300 hover:bg-gray-50"
        }`}
      >
        Previous
      </button>

      <div className="text-sm text-gray-500">
        Page <span className="font-medium">{page}</span> of{" "}
        <span className="font-medium">{totalPages}</span>
      </div>

      <button
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className={`px-3 py-1.5 rounded-md border text-sm ${
          page >= totalPages
            ? "text-gray-400 border-gray-200 cursor-not-allowed"
            : "text-gray-700 border-gray-300 hover:bg-gray-50"
        }`}
      >
        Next
      </button>
    </div>
  );
}
