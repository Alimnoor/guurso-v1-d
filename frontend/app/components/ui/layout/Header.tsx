"use client";
import { Bell, User } from "lucide-react";

interface HeaderProps {
  activePage?: string; // make optional for safety
}

export default function AdminHeader({ activePage }: HeaderProps) {
  const pageTitle = activePage
    ? activePage.charAt(0).toUpperCase() + activePage.slice(1)
    : "Dashboard";

  return (
    <header className="sticky top-0 z-10 bg-gradient-to-r from-[#FF5F6D] to-[#FFC371] text-white border-b border-gray-300 shadow-sm flex items-center justify-between px-4 py-3">
      <h1 className="font-semibold text-lg">{pageTitle}</h1>
      <div className="flex items-center gap-4">
        <Bell size={20} className="cursor-pointer" />
        <User size={20} className="cursor-pointer" />
      </div>
    </header>
  );
}
