"use client";

import React, {
  ReactNode,
  useEffect,
  useRef,
  useState,
  Dispatch,
  SetStateAction,
} from "react";
import { motion } from "framer-motion";
import AdminSidebar from "./Sidebar";
import AdminHeader from "./Header";
import AdminFooter from "./Footer";

interface LayoutProps {
  children: ReactNode;
  activePage: string;
  setActivePage: Dispatch<SetStateAction<string>>;
}

export default function AdminLayout({
  children,
  activePage,
  setActivePage,
}: LayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState<number>(240);
  const [hovering, setHovering] = useState(false);
  const isResizing = useRef(false);

  // ✅ Restore saved state
  useEffect(() => {
    const savedWidth = localStorage.getItem("admin_sidebar_width");
    const savedCollapsed = localStorage.getItem("admin_sidebar_collapsed");
    if (savedWidth) setSidebarWidth(Number(savedWidth));
    if (savedCollapsed) setCollapsed(JSON.parse(savedCollapsed));
  }, []);

  // ✅ Handle drag movement
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!isResizing.current) return;
      const newW = Math.max(60, Math.min(420, e.clientX));
      setSidebarWidth(newW);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!isResizing.current) return;
      const touch = e.touches[0];
      if (!touch) return;
      const newW = Math.max(60, Math.min(420, touch.clientX));
      setSidebarWidth(newW);
    };

    const stop = () => {
      if (!isResizing.current) return;
      isResizing.current = false;
      document.body.style.cursor = "";

      // ✅ Auto-collapse / expand logic
      if (sidebarWidth < 120) {
        setCollapsed(true);
        localStorage.setItem("admin_sidebar_collapsed", "true");
      } else if (sidebarWidth > 140) {
        setCollapsed(false);
        localStorage.setItem("admin_sidebar_collapsed", "false");
        localStorage.setItem("admin_sidebar_width", String(sidebarWidth));
      }
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("mouseup", stop);
    window.addEventListener("touchend", stop);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("mouseup", stop);
      window.removeEventListener("touchend", stop);
    };
  }, [sidebarWidth]);

  const handleResizeStart = (e: React.MouseEvent | React.TouchEvent) => {
    isResizing.current = true;
    document.body.style.cursor = "col-resize";
    e.preventDefault();
  };

  // ✅ When user toggles sidebar (clicks drawer icon)
  const handleToggleCollapse = () => {
    if (collapsed) {
      // Expanding: restore to a clean default width
      const defaultWidth = 200;
      setSidebarWidth(defaultWidth);
      localStorage.setItem("admin_sidebar_width", String(defaultWidth));
      localStorage.setItem("admin_sidebar_collapsed", "false");
      setCollapsed(false);
    } else {
      // Collapsing: snap to mini size
      setCollapsed(true);
      localStorage.setItem("admin_sidebar_collapsed", "true");
    }
  };

  const appliedWidth = collapsed ? 80 : sidebarWidth;

  return (
    <div className="flex min-h-screen w-full bg-white select-none">
      {/* Sidebar */}
      <motion.aside
        animate={{ width: appliedWidth }}
        transition={{ type: "spring", stiffness: 200, damping: 30 }}
        style={{ minWidth: appliedWidth, maxWidth: collapsed ? 80 : 420 }}
        className=" border-r border-gray-200  shadow-sm flex flex-col relative overflow-hidden"
      >
        <AdminSidebar
          collapsed={collapsed}
          setCollapsed={handleToggleCollapse} // ✅ override default toggle
          activePage={activePage}
          setActivePage={setActivePage}
        />
      </motion.aside>

      {/* Resizer hover zone */}
      <div
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        onMouseDown={handleResizeStart}
        onTouchStart={handleResizeStart}
        className="relative z-10"
        style={{ width: 12, cursor: "col-resize" }}
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: hovering ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          className="absolute left-1/2 top-0 -translate-x-1/2 w-[2px] h-full bg-gray-300 rounded-full"
        />
      </div>

      {/* Main content */}
      <div className="flex-1 w-full flex flex-col overflow-hidden">
        <AdminHeader activePage={activePage} />
        <main className="flex-1 p-4 overflow-y-auto">{children}</main>
        <AdminFooter />
      </div>
    </div>
  );
}
