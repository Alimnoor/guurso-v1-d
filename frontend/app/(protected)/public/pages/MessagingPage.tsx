"use client";
import React from "react";
import { useThemeStore } from "@/app/store/ThemeStore";

export default function ThemeToggleButton() {
  const { theme, toggleTheme } = useThemeStore();

  return (
    <button
      onClick={toggleTheme}
      className="px-4 py-2 rounded-md border bg-gray-100 text-amber-500  dark:bg-gray-800 dark:text-white"
    >
      Switch to {theme === "light" ? "Dark" : "Light"} Mode
    </button>
  );
}
