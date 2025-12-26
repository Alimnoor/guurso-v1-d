// app/admin/users/page.tsx
"use client";

import React, { useState } from "react";
import TableSortable from "@/app/components/ui/table/TableSortable";
import Pagination from "@/app/components/ui/table/Pagination";

const allUsers = Array.from({ length: 53 }, (_, i) => ({
  id: i + 1,
  name: `User ${i + 1}`,
  email: `user${i + 1}@example.com`,
  role: i % 3 === 0 ? "Admin" : "User",
  createdAt: new Date(2025, 0, i + 1).toISOString(),
}));

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const limit = 10;

  const start = (page - 1) * limit;
  const end = start + limit;
  const pageData = allUsers.slice(start, end);

  const columns = [
    { key: "name", label: "Name", sortable: true },
    { key: "email", label: "Email", sortable: true },
    { key: "role", label: "Role", sortable: true },
    {
      key: "createdAt",
      label: "Created",
      sortable: true,
      render: (v: any) => new Date(v).toLocaleDateString(),
    },
  ];

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4">Users</h2>
      <TableSortable
        columns={columns}
        data={pageData}
        page={page}
        limit={limit}
        totalItems={allUsers.length}
        onPageChange={setPage}
      />
    </div>
  );
}
