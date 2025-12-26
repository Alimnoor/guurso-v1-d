"use client";
import { Home, Settings, Users, Menu } from "lucide-react";
import { Dispatch, SetStateAction } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: Dispatch<SetStateAction<boolean>>;
  activePage: string;
  setActivePage: Dispatch<SetStateAction<string>>;
}

export default function AdminSidebar({
  collapsed,
  setCollapsed,
  activePage,
  setActivePage,
}: SidebarProps) {
  const menuItems = [
    { id: "dashboard", icon: <Home size={18} />, label: "Dashboard" },
    { id: "users", icon: <Users size={18} />, label: "Users" },
    { id: "settings", icon: <Settings size={18} />, label: "Settings" },
  ];

  return (
    <div className="flex flex-col h-full px-2">
      <div className="flex  items-center justify-between p-4 border-b border-gray-200">
        {!collapsed && <span className="font-bold text-lg">Admin</span>}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded hover:bg-gray-100"
        >
          <Menu size={20} />
        </button>
      </div>

      <nav className="flex-1 mt-4 space-y-2 ">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActivePage(item.id)}
            className={`flex items-center gap-3 p-3 w-full text-left text-gray-600 font-semibold rounded border-b border-gray-300 shadow-sm hover:bg-gray-100 transition ${
              activePage === item.id ? "bg-gray-100 font-medium" : ""
            }`}
          >
            {item.icon}
            <AnimatePresence>
              {!collapsed && (
                <motion.span
                  key={item.label}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.25, delay: 0, ease: "easeInOut" }}
                >
                  {item.label}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        ))}
      </nav>
    </div>
  );
}
