// components/profile/Avatar.tsx
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef } from "react";
import { useProfileImageStore } from "@/app/lib/image-store";

interface AvatarProps {
  size?: "sm" | "md" | "lg" | "xl";
  editable?: boolean;
  firstName?: string;
  lastName?: string;
  className?: string;
  onImageChange?: (file: File) => void;
}

// SVG Icons as React components
const CameraIcon = ({ className = "w-6 h-6" }) => (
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
      d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" 
    />
    <path 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      strokeWidth={2} 
      d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" 
    />
  </svg>
);

const UserIcon = ({ className = "w-6 h-6" }) => (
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
  </svg>
);

const XMarkIcon = ({ className = "w-4 h-4" }) => (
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
      d="M6 18L18 6M6 6l12 12" 
    />
  </svg>
);

export const Avatar = ({
  size = "md",
  editable = false,
  firstName = "",
  lastName = "",
  className = "",
  onImageChange,
}: AvatarProps) => {
  const { image, uploadProfileImage, deleteProfileImage, loading, uploadProgress } = useProfileImageStore();
  const [isHovered, setIsHovered] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sizeClasses = {
    sm: "w-12 h-12 text-sm",
    md: "w-20 h-20 text-lg",
    lg: "w-32 h-32 text-xl",
    xl: "w-40 h-40 text-2xl",
  };

  const iconSizes = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6",
    xl: "w-8 h-8",
  };

  const getInitials = () => {
    const first = firstName?.charAt(0) || "";
    const last = lastName?.charAt(0) || "";
    return (first + last).toUpperCase() || "?";
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (onImageChange) {
        onImageChange(file);
      } else {
        uploadProfileImage(file);
      }
    }
  };

  const handleRemoveImage = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteProfileImage();
    } catch (error) {
      console.error("Failed to remove image:", error);
    }
  };

  return (
    <motion.div
      className={`relative ${className}`}
      onHoverStart={() => editable && setIsHovered(true)}
      onHoverEnd={() => editable && setIsHovered(false)}
      whileHover={editable ? { scale: 1.02 } : {}}
      whileTap={editable ? { scale: 0.98 } : {}}
    >
      <div className="relative">
        {/* Avatar Container */}
        <motion.div
          className={`
            ${sizeClasses[size]} 
            rounded-2xl flex items-center justify-center 
            bg-gradient-to-br from-blue-500 to-purple-600 
            text-white font-bold shadow-lg border-4 border-white
            overflow-hidden cursor-${editable ? 'pointer' : 'default'}
            relative
          `}
          onClick={() => editable && fileInputRef.current?.click()}
        >
          {/* Profile Image or Initials */}
          <AnimatePresence mode="wait">
            {image?.image ? (
              <motion.img
                key="image"
                src={image.image}
                alt={`${firstName} ${lastName}`}
                className="w-full h-full object-cover"
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
              />
            ) : (
              <motion.div
                key="initials"
                className="w-full h-full flex items-center justify-center"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                transition={{ duration: 0.3 }}
              >
                {getInitials()}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Upload Progress Overlay */}
          {loading && uploadProgress > 0 && (
            <motion.div
              className="absolute inset-0 bg-black/50 flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="text-white text-sm font-medium">
                {uploadProgress}%
              </div>
            </motion.div>
          )}

          {/* Loading Spinner */}
          {loading && uploadProgress === 0 && (
            <motion.div
              className="absolute inset-0 bg-black/50 flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <motion.div
                className="w-6 h-6 border-2 border-white border-t-transparent rounded-full"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              />
            </motion.div>
          )}
        </motion.div>

        {/* Edit Overlay */}
        <AnimatePresence>
          {isHovered && editable && (
            <motion.div
              className="absolute inset-0 bg-black/50 rounded-2xl flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <CameraIcon className={`${iconSizes[size]} text-white`} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Remove Image Button */}
        <AnimatePresence>
          {editable && image?.image && (isHovered || loading) && (
            <motion.button
              className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white shadow-lg border-2 border-white"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleRemoveImage}
              disabled={loading}
            >
              <XMarkIcon className="w-3 h-3" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Online Status Indicator */}
        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 border-2 border-white rounded-full" />
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />
    </motion.div>
  );
};