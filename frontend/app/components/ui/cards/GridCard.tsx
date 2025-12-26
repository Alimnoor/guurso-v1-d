"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image, { StaticImageData } from "next/image";
import { MapPin, Heart, Sparkles, Check, Star } from "lucide-react";

interface CompactProfileCardProps {
  name: string;
  age: number;
  location: string;
  image: string | StaticImageData;
  isOnline?: boolean;
  onMatch?: (type: "regular" | "super") => void;
}

export default function CompactProfileCard({
  name,
  age,
  location,
  image,
  isOnline = false,
  onMatch,
}: CompactProfileCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [matchType, setMatchType] = useState<"none" | "regular" | "super">("none");
  const [showMatchFeedback, setShowMatchFeedback] = useState(false);
  const [showSuperAnimation, setShowSuperAnimation] = useState(false);
  const [showMatchAnimation, setShowMatchAnimation] = useState(false);

  const handleMatch = (type: "regular" | "super") => {
    if (matchType !== "none") return;
    
    setMatchType(type);
    setIsLiked(true);
    
    if (type === "super") {
      setShowSuperAnimation(true);
      setTimeout(() => setShowSuperAnimation(false), 2000);
    } else {
      setShowMatchAnimation(true);
      setTimeout(() => setShowMatchAnimation(false), 1500);
    }
    
    setShowMatchFeedback(true);
    
    // Call the parent callback if provided
    onMatch?.(type);
    
    // Hide feedback after 2 seconds
    setTimeout(() => {
      setShowMatchFeedback(false);
    }, 2000);
  };

  // Sparkle particle component for Super Like
  const SparkleParticle = ({ delay = 0 }: { delay?: number }) => (
    <motion.div
      initial={{ scale: 0, opacity: 0, rotate: 0 }}
      animate={{ scale: 1, opacity: 1, rotate: 180 }}
      exit={{ scale: 0, opacity: 0, rotate: 360 }}
      transition={{ 
        duration: 1.5, 
        delay,
        ease: "easeOut" 
      }}
      className="absolute"
      style={{
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
      }}
    >
      <Sparkles className="w-3 h-3 text-yellow-400 drop-shadow-lg" />
    </motion.div>
  );

  // Heart particle component for Regular Match
  const HeartParticle = ({ delay = 0 }: { delay?: number }) => (
    <motion.div
      initial={{ scale: 0, opacity: 0, y: 0 }}
      animate={{ 
        scale: [0, 1, 0.8, 0],
        opacity: [0, 1, 1, 0],
        y: -80,
        x: Math.random() * 60 - 30,
      }}
      transition={{ 
        duration: 1.5,
        delay,
        ease: "easeOut" 
      }}
      className="absolute bottom-0"
      style={{
        left: `${Math.random() * 100}%`,
      }}
    >
      <Heart className="w-3 h-3 text-pink-500 fill-current drop-shadow-lg" />
    </motion.div>
  );

  // Floating stars for super like animation
  const FloatingStar = ({ delay = 0 }: { delay?: number }) => (
    <motion.div
      initial={{ scale: 0, opacity: 0, y: 0 }}
      animate={{ 
        scale: [0, 1, 0.8, 0],
        opacity: [0, 1, 1, 0],
        y: -100,
        x: Math.random() * 100 - 50,
      }}
      transition={{ 
        duration: 2,
        delay,
        ease: "easeOut" 
      }}
      className="absolute bottom-0"
      style={{
        left: `${Math.random() * 100}%`,
      }}
    >
      <Star className="w-4 h-4 text-orange-400 fill-current drop-shadow-lg" />
    </motion.div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="relative bg-white/80 backdrop-blur-xl border border-white/40 rounded-2xl shadow-lg hover:shadow-xl overflow-hidden group cursor-pointer"
    >
      {/* Super Like Animation Overlay */}
      <AnimatePresence>
        {showSuperAnimation && (
          <>
            {/* Golden Glow Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 bg-gradient-to-br from-yellow-400/20 via-orange-400/30 to-pink-400/20 z-30 rounded-2xl"
            />
            
            {/* Sparkling Border */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.2, opacity: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="absolute inset-0 border-2 border-yellow-400/50 rounded-2xl z-30"
            />
            
            {/* Floating Particles Container */}
            <div className="absolute inset-0 z-40 pointer-events-none">
              {/* Multiple sparkle particles */}
              {[...Array(12)].map((_, i) => (
                <SparkleParticle key={i} delay={i * 0.1} />
              ))}
              
              {/* Floating stars */}
              {[...Array(8)].map((_, i) => (
                <FloatingStar key={i} delay={i * 0.15} />
              ))}
            </div>

            {/* Pulse Effect */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ 
                scale: [0.8, 1.2, 1],
                opacity: [0, 0.8, 0] 
              }}
              transition={{ 
                duration: 2,
                ease: "easeOut" 
              }}
              className="absolute inset-0 bg-gradient-to-r from-yellow-400/40 to-orange-400/40 rounded-2xl z-25"
            />
          </>
        )}
      </AnimatePresence>

      {/* Regular Match Animation Overlay */}
      <AnimatePresence>
        {showMatchAnimation && (
          <>
            {/* Pink Glow Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 bg-gradient-to-br from-pink-400/15 via-purple-400/20 to-blue-400/15 z-30 rounded-2xl"
            />
            
            {/* Heart Border */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.1, opacity: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="absolute inset-0 border-2 border-pink-400/40 rounded-2xl z-30"
            />
            
            {/* Floating Hearts Container */}
            <div className="absolute inset-0 z-40 pointer-events-none">
              {/* Multiple heart particles */}
              {[...Array(10)].map((_, i) => (
                <HeartParticle key={i} delay={i * 0.1} />
              ))}
            </div>

            {/* Gentle Pulse Effect */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ 
                scale: [0.9, 1.1, 1],
                opacity: [0, 0.6, 0] 
              }}
              transition={{ 
                duration: 1.5,
                ease: "easeOut" 
              }}
              className="absolute inset-0 bg-gradient-to-r from-pink-400/30 to-purple-400/30 rounded-2xl z-25"
            />
          </>
        )}
      </AnimatePresence>

      {/* Image Container */}
      <div className="relative aspect-[3/4] overflow-hidden">
        <motion.div
          animate={{ 
            scale: showSuperAnimation ? 1.05 : showMatchAnimation ? 1.03 : 1,
          }}
          transition={{ duration: 0.5 }}
        >
          <Image
            src={image}
            alt={`${name}'s profile`}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
          />
        </motion.div>
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        
        {/* Online Status */}
        {isOnline && (
          <motion.div 
            className="absolute top-2 left-2 flex items-center gap-1"
            animate={{ scale: showSuperAnimation ? 1.2 : showMatchAnimation ? 1.1 : 1 }}
            transition={{ duration: 0.3 }}
          >
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span className="text-xs text-white font-medium">Online</span>
          </motion.div>
        )}
        
        {/* Match Feedback Popup */}
        <AnimatePresence>
          {showMatchFeedback && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: -20 }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
            >
              <motion.div 
                className={`px-3 py-2 rounded-full backdrop-blur-md border ${
                  matchType === "super" 
                    ? "bg-gradient-to-r from-yellow-400/20 to-orange-400/20 border-yellow-400/30 text-yellow-600" 
                    : "bg-gradient-to-r from-pink-400/20 to-purple-400/20 border-pink-400/30 text-pink-600"
                }`}
                animate={{
                  scale: [1, 1.2, 1],
                  y: [0, -5, 0],
                }}
                transition={{ duration: 0.5 }}
              >
                <div className="flex items-center gap-1 text-sm font-semibold">
                  <Check className="w-3 h-3" />
                  {matchType === "super" ? "Super Liked!" : "Matched!"}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Buttons */}
        <div className="absolute bottom-2 right-2 flex gap-1 z-20">
          {/* Regular Match Button */}
          <motion.button
            onClick={(e) => {
              e.stopPropagation();
              handleMatch("regular");
            }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            disabled={matchType !== "none"}
            animate={{
              scale: showMatchAnimation ? 1.3 : 1,
            }}
            transition={{ duration: 0.3 }}
            className={`p-1.5 rounded-full backdrop-blur-md border shadow-sm transition-all ${
              matchType === "regular"
                ? "bg-gradient-to-r from-pink-400/20 to-purple-400/20 border-pink-400/30 text-pink-600"
                : matchType === "none"
                ? "bg-white/20 border-white/30 text-white hover:bg-white/30 hover:bg-gradient-to-r hover:from-pink-400/20 hover:to-purple-400/20"
                : "bg-gray-400/20 border-gray-400/30 text-gray-400 cursor-not-allowed"
            }`}
          >
            <Heart 
              className={`w-3 h-3 ${matchType === "regular" ? "fill-current" : ""}`} 
            />
          </motion.button>

          {/* Super Like Button */}
          <motion.button
            onClick={(e) => {
              e.stopPropagation();
              handleMatch("super");
            }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            disabled={matchType !== "none"}
            animate={{
              scale: showSuperAnimation ? 1.3 : 1,
            }}
            transition={{ duration: 0.3 }}
            className={`p-1.5 rounded-full backdrop-blur-md border shadow-sm transition-all ${
              matchType === "super"
                ? "bg-gradient-to-r from-yellow-400/20 to-orange-400/20 border-yellow-400/30 text-yellow-600"
                : matchType === "none"
                ? "bg-white/20 border-white/30 text-white hover:bg-white/30 hover:bg-gradient-to-r hover:from-yellow-400/20 hover:to-orange-400/20"
                : "bg-gray-400/20 border-gray-400/30 text-gray-400 cursor-not-allowed"
            }`}
          >
            <Sparkles 
              className={`w-3 h-3 ${matchType === "super" ? "fill-current" : ""}`} 
            />
          </motion.button>
        </div>
      </div>

      {/* Info Section */}
      <motion.div 
        className="p-3"
        animate={{
          backgroundColor: showSuperAnimation 
            ? "rgba(253, 230, 138, 0.1)" 
            : showMatchAnimation 
            ? "rgba(249, 168, 212, 0.1)" 
            : "transparent",
        }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-start justify-between">
          <div className="min-w-0 flex-1">
            <motion.h3 
              className="text-sm font-semibold truncate"
              animate={{
                color: showSuperAnimation 
                  ? "#f59e0b" 
                  : showMatchAnimation 
                  ? "#ec4899" 
                  : "#1f2937",
              }}
              transition={{ duration: 0.5 }}
            >
              {name}, <motion.span 
                className={showSuperAnimation ? "text-yellow-600" : showMatchAnimation ? "text-pink-600" : "text-gray-600"}
              >
                {age}
              </motion.span>
            </motion.h3>
            <motion.div 
              className="flex items-center mt-0.5"
              animate={{
                color: showSuperAnimation 
                  ? "#d97706" 
                  : showMatchAnimation 
                  ? "#db2777" 
                  : "#6b7280",
              }}
              transition={{ duration: 0.5 }}
            >
              <MapPin className="w-3 h-3 mr-1 flex-shrink-0" />
              <span className="text-xs truncate">{location}</span>
            </motion.div>
          </div>
          
          {/* Match Status Indicator */}
          {matchType !== "none" && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className={`w-2 h-2 rounded-full flex-shrink-0 mt-1 ${
                matchType === "super" 
                  ? "bg-gradient-to-r from-yellow-400 to-orange-400 animate-pulse" 
                  : "bg-gradient-to-r from-pink-400 to-purple-400 animate-pulse"
              }`}
            />
          )}
        </div>
      </motion.div>

      {/* Continuous Effects for Liked Cards */}
      <AnimatePresence>
        {matchType !== "none" && !showSuperAnimation && !showMatchAnimation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 pointer-events-none z-10"
          >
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
                  left: `${20 + i * 30}%`,
                  top: `${30 + i * 20}%`,
                }}
              >
                {matchType === "super" ? (
                  <Sparkles className="w-2 h-2 text-yellow-400/70" />
                ) : (
                  <Heart className="w-2 h-2 text-pink-400/70" />
                )}
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}