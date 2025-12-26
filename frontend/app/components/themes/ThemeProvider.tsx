"use client";

import { useEffect } from "react";
import { useThemeStore } from "@/app/store/ThemeStore";


export default function ThemeProvider({ children }: { children: React.ReactNode }) {
    const { theme } = useThemeStore()

    useEffect(() => {
        const root = document.documentElement
        
        // Remove both classes first
        root.classList.remove('light', 'dark')
        // Add the current theme
        root.classList.add(theme)
        
        // Also set data-theme attribute for better compatibility
        root.setAttribute('data-theme', theme)
    }, [theme])

    return <>{children}</>
}