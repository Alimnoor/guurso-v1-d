// components/profile/ProfileHeader.tsx
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Avatar } from "@/app/components/profile/modules/ProfileAvatar";
import { useState } from "react";

interface ProfileHeaderProps {
  basic: {
    first_name?: string;
    last_name?: string;
    location?: string;
  };
  isPremium?: boolean;
  editable?: boolean;
  className?: string;
}

// SVG Icons as React components
const CrownIcon = ({ className = "w-5 h-5" }) => (
  <svg 
    className={className} 
    fill="none" 
    viewBox="0 0 24 24" 
    stroke="currentColor"
  >
    <path 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      strokeWidth={2} 
      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" 
    />
    <path 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      strokeWidth={2} 
      d="M5 14l2-2m0 0l2-2m-2 2l2 2m-2-2l-2 2m4 4l2-2m0 0l2-2m-2 2l2 2m-2-2l-2 2" 
    />
  </svg>
);

const MapPinIcon = ({ className = "w-5 h-5" }) => (
  <svg 
    className={className} 
    fill="none" 
    viewBox="0 0 24 24" 
    stroke="currentColor"
  >
    <path 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      strokeWidth={2} 
      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" 
    />
    <path 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      strokeWidth={2} 
      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" 
    />
  </svg>
);

export const ProfileHeader = ({
  basic,
  isPremium = false,
  editable = false,
  className = "",
}: ProfileHeaderProps) => {
  const { first_name = "", last_name = "", location = "" } = basic;
  const [imageError, setImageError] = useState(false);

  const fullName = [first_name, last_name].filter(Boolean).join(" ") || "Unnamed";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={`
        bg-gradient-to-br from-white/90 to-white/70
        backdrop-blur-xl rounded-3xl p-6 sm:p-8
        shadow-2xl shadow-blue-500/10
        border border-white/60
        ${className}
      `}
    >
      <div className="flex items-center gap-6 flex-col">
        {/* Avatar Section */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          <Avatar
            size="lg"
            editable={editable}
            firstName={first_name}
            lastName={last_name}
          />
        </motion.div>

        {/* Profile Info Section */}
        <div className="flex-1 min-w-0 w-full space-y-4">
          {/* Name and Premium Badge */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <motion.h1
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="text-2xl sm:text-3xl font-bold text-gray-900 truncate"
            >
              {fullName}
            </motion.h1>

            <div className="flex items-center gap-2">
              <AnimatePresence>
                {isPremium && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.4, type: "spring", stiffness: 200 }}
                    className="flex items-center gap-2 px-3 py-1 bg-amber-400/90 rounded-full text-white text-sm font-semibold shadow-lg"
                  >
                    <CrownIcon className="w-4 h-4" />
                    <span>Premium</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {!isPremium && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="px-3 py-1 bg-gray-100 rounded-full text-gray-600 text-sm font-medium"
                >
                  Regular
                </motion.div>
              )}
            </div>
          </div>

          {/* Location */}
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="flex items-center gap-2 text-gray-600"
          >
            <MapPinIcon className="w-5 h-5" />
            <span className="text-sm sm:text-lg font-medium">
              {location || "No location set"}
            </span>
          </motion.div>

          {/* Additional Info Row */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-6 pt-2"
          >
            {/* Online Status */}
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span className="text-sm text-gray-500">Online</span>
            </div>
            
            {/* Separator (hidden on small screens) */}
            <div className="hidden sm:block h-4 w-px bg-gray-300" />
            
            {/* Member Since */}
            <div className="text-sm text-gray-500">
              Member since 2024
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};