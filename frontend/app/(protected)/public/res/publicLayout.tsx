"use client";

import React, { ReactNode, Dispatch, SetStateAction, useState } from "react";
import { motion } from "framer-motion";
import MainMenus from "./MainMenus";

interface LayoutProps {
  children: ReactNode;
  activePage: string;
  setActivePage: Dispatch<SetStateAction<string>>;
}

export default function PublicLayout({
  children,
  activePage,
  setActivePage,
}: LayoutProps) {
  const [hovering, setHovering] = useState(false);

  return (
    <div className="relative flex min-h-screen flex-col bg-gradient-to-b from-white to-gray-50">
      {/* Scrollable Main Area */}
      <main className="flex-grow px-2 pb-[90px] md:pb-[100px] pt-2  md:p-8 lg:p-12 overflow-x-hidden">
        {/* 👇 Add padding-bottom equal to footer height (to avoid overlap) */}
        {children}
      </main>

      {/* Fixed Footer Navigation */}
      <motion.footer
        className="fixed bottom-0 left-0 w-full z-50 bg-white/80 backdrop-blur-xl border-t border-gray-200 shadow-[0_-2px_8px_rgba(0,0,0,0.05)]"
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 100 }}
      >
        <MainMenus activePage={activePage} setActivePage={setActivePage} />
      </motion.footer>
    </div>
  );
}
