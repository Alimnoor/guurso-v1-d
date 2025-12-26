"use client";

import Image from "next/image";
import { cn } from "@/app/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Crown, Sparkles, Check, Zap } from "lucide-react";

interface AvatarProps {
  src?: string | null;
  alt?: string;
  size?: number;
  badge?: "regular" | "premium" | "verified" | null;
  className?: string;
  progress?: number; // 0-100 for profile completion
  isOnline?: boolean;
  showProgress?: boolean;
  onClick?: () => void;
}

/**
 * Modern reusable Avatar component with circular progress and animations
 */
export function Avatar({
  src,
  alt = "User avatar",
  size = 64,
  badge = null,
  className,
  progress = 0,
  isOnline = false,
  showProgress = true,
  onClick,
}: AvatarProps) {
  const isPremium = badge === "premium";
  const isVerified = badge === "verified";
  const strokeWidth = Math.max(2, size * 0.04); // Responsive stroke width
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const placeholder = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="text-gray-300"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      width={size * 0.6}
      height={size * 0.6}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.5 20.25a8.25 8.25 0 0115 0"
      />
    </svg>
  );

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.05, rotate: 2 }}
      whileTap={{ scale: 0.95 }}
      transition={{ 
        type: "spring", 
        stiffness: 400, 
        damping: 25 
      }}
      className={cn(
        "relative inline-flex items-center justify-center rounded-full bg-gradient-to-br from-gray-100 to-gray-200",
        "hover:shadow-xl transition-all duration-300 cursor-pointer",
        className
      )}
      style={{ 
        width: size, 
        height: size,
        background: showProgress && progress > 0 
          ? `conic-gradient(from 0deg, #8b5cf6 0% ${progress}%, #e5e7eb ${progress}% 100%)`
          : undefined
      }}
      onClick={onClick}
    >
      {/* Circular Progress Background */}
      {showProgress && progress > 0 && (
        <motion.svg
          className="absolute inset-0 -rotate-90 pointer-events-none"
          width={size}
          height={size}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="url(#progressGradient)"
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ 
              duration: 1.5, 
              ease: "easeOut",
              delay: 0.3 
            }}
          />
          <defs>
            <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="50%" stopColor="#ec4899" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
        </motion.svg>
      )}

      {/* Main Avatar Content */}
      <div 
        className={cn(
          "relative rounded-full bg-white overflow-hidden", // Keep overflow-hidden only here
          "transform transition-all duration-300",
          showProgress && progress > 0 ? "m-1.5" : "m-0.5"
        )}
        style={{ 
          width: showProgress && progress > 0 ? size - 6 : size - 2, 
          height: showProgress && progress > 0 ? size - 6 : size - 2 
        }}
      >
        {src ? (
          <motion.div
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <Image
              src={src}
              alt={alt}
              width={size}
              height={size}
              className="object-cover w-full h-full transition-transform duration-500 hover:scale-110"
            />
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50"
          >
            {placeholder}
          </motion.div>
        )}

        {/* Online Status - Positioned inside but with proper z-index */}
        <AnimatePresence>
          {isOnline && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="absolute top-0 right-0 z-10"
            >
              <div className="relative">
                <div className="w-3 h-3 bg-green-500 rounded-full border-2 border-white shadow-lg" />
                <motion.div
                  className="absolute inset-0 bg-green-500 rounded-full"
                  animate={{ scale: [1, 1.5, 1], opacity: [0.7, 0, 0.7] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Badge System - Positioned outside the main content */}
      <AnimatePresence>
        {badge && (
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 180 }}
            transition={{ type: "spring", stiffness: 500, damping: 15 }}
            className={cn(
              "absolute border-2 border-white rounded-full shadow-lg flex items-center justify-center z-20",
              isPremium && "bg-gradient-to-br from-yellow-400 to-orange-500",
              isVerified && "bg-gradient-to-br from-blue-500 to-purple-600",
              !isPremium && !isVerified && "bg-green-500"
            )}
            style={{
              width: Math.max(20, size / 3.5), // Minimum size for visibility
              height: Math.max(20, size / 3.5),
              bottom: size * 0.05, // Position from bottom
              right: size * 0.05,  // Position from right
            }}
          >
            {isPremium && (
              <motion.div
                animate={{ 
                  rotate: [0, 10, -10, 0],
                  scale: [1, 1.1, 1]
                }}
                transition={{ duration: 2, repeat: Infinity }}
                className="flex items-center justify-center w-full h-full"
              >
                <Crown 
                  className="text-white fill-current" 
                  style={{ 
                    width: Math.max(12, size / 5), 
                    height: Math.max(12, size / 5) 
                  }} 
                />
              </motion.div>
            )}
            {isVerified && (
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="flex items-center justify-center w-full h-full"
              >
                <Check 
                  className="text-white" 
                  style={{ 
                    width: Math.max(10, size / 6), 
                    height: Math.max(10, size / 6) 
                  }} 
                  strokeWidth={3}
                />
              </motion.div>
            )}
            {!isPremium && !isVerified && (
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="flex items-center justify-center w-full h-full"
              >
                <Zap 
                  className="text-white fill-current" 
                  style={{ 
                    width: Math.max(10, size / 6), 
                    height: Math.max(10, size / 6) 
                  }} 
                />
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Progress Percentage (shown on hover) */}
      <AnimatePresence>
        {showProgress && progress > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileHover={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center z-30 pointer-events-none"
          >
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-white text-xs font-bold drop-shadow-lg"
              style={{ fontSize: Math.max(10, size / 8) }}
            >
              {progress}%
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Continuous Sparkle Effect for Premium Users */}
      <AnimatePresence>
        {isPremium && (
          <div className="absolute inset-0 pointer-events-none z-10">
            {[...Array(3)].map((_, i) => (
              <motion.div
                key={i}
                animate={{
                  scale: [0, 1, 0],
                  opacity: [0, 1, 0],
                  rotate: [0, 180, 360],
                }}
                transition={{
                  duration: 3,
                  delay: i * 1,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="absolute"
                style={{
                  left: `${15 + i * 35}%`,
                  top: `${15 + i * 25}%`,
                }}
              >
                <Sparkles 
                  className="text-yellow-400" 
                  style={{ 
                    width: Math.max(8, size / 10), 
                    height: Math.max(8, size / 10) 
                  }} 
                />
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}