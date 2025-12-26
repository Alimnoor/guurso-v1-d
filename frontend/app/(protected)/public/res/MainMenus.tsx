"use client";
import { User, Search, Sparkles, Moon, MessageSquare, } from "lucide-react";
import { Dispatch, SetStateAction } from "react";
import { motion } from "framer-motion";

interface SidebarProps {
    activePage: string;
    setActivePage: Dispatch<SetStateAction<string>>;
}

export default function MainMenus({

    activePage,
    setActivePage,
}: SidebarProps) {
    const menuItems = [
        { id: "profile", icon: <User size={18} />, label: "Profile" },
        { id: "explorer", icon: <Search size={18} />, label: "Explorer" },
        { id: "matching", icon: <Sparkles size={18} />, label: "Matching" },
        { id: "deen", icon: <Moon size={18} />, label: "Deen" },
        { id: "messaging", icon: <MessageSquare size={18} />, label: "Messaging" },
        
    ];

    return (

      <nav className="flex w-full justify-around rounded-t-2xl p-2 backdrop-blur-md bg-gradient-to-r from-pink-400 via-fuchsia-500 to-purple-600 shadow-[0_-4px_20px_rgba(0,0,0,0.2)]">
  {menuItems.map((item) => (
    <motion.button
      key={item.id}
      onClick={() => setActivePage(item.id)}
      animate={{ scale: activePage === item.id ? 1.3 : 1 }}
      transition={{
        type: "spring",
        stiffness: 500,
        damping: 20,
      }}
      whileTap={{ scale: 0.9 }}
      className={`relative flex flex-col items-center justify-center p-2 rounded-full transition-all duration-200 ${
        activePage === item.id
          ? "text-white drop-shadow-[0_2px_6px_rgba(255,255,255,0.8)]"
          : "text-white/70 hover:text-white"
      }`}
    >
      <motion.span
        animate={{
          color: activePage === item.id ? "#fff" : "rgba(255,255,255,0.7)",
          opacity: activePage === item.id ? 1 : 0.8,
        }}
        transition={{
          type: "tween",
          duration: 0.25,
          ease: "easeInOut",
        }}
      >
        {item.icon}
      </motion.span>

      {/* optional pulse highlight */}
      {activePage === item.id && (
        <motion.div
          layoutId="active-indicator"
          className="absolute bottom-0 h-1 w-6 rounded-full bg-white/90"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 20 }}
        />
      )}
    </motion.button>
  ))}
</nav>


    );
}
