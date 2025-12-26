"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image, { StaticImageData } from "next/image";
import { Heart, MapPin, ChevronDown, ChevronUp, MessageCircle, Sparkles, Check } from "lucide-react";

interface ProfileCardProps {
  name: string;
  age: number;
  location: string;
  bio: string;
  image: string | StaticImageData;
}

type MatchType = "none" | "regular" | "super";

export default function ProfileCard({
  name,
  age,
  location,
  bio,
  image,
}: ProfileCardProps) {
  const [liked, setLiked] = useState(false);
  const [selected, setSelected] = useState(false);
  const [showFullBio, setShowFullBio] = useState(false);
  const [matchType, setMatchType] = useState<MatchType>("none");
  const [showAlreadySent, setShowAlreadySent] = useState(false);
  
  const MAX_BIO_LENGTH = 120;
  const truncatedBio = bio.length > MAX_BIO_LENGTH 
    ? bio.substring(0, MAX_BIO_LENGTH) + "..." 
    : bio;

  const handleCardClick = () => {
    setSelected(!selected);
  };

  const handleMatchRequest = (type: "regular" | "super") => {
    if (matchType !== "none") {
      // Show already sent popup
      setShowAlreadySent(true);
      setTimeout(() => setShowAlreadySent(false), 2000);
      return;
    }
    
    setMatchType(type);
  };

  const getButtonConfig = (type: "regular" | "super") => {
    const isActive = matchType === type;
    const isDisabled = matchType !== "none" && matchType !== type;
    
    if (type === "regular") {
      return {
        label: isActive ? "Match Sent!" : "Send Match",
        icon: isActive ? Check : MessageCircle,
        gradient: "from-blue-500 to-purple-500",
        activeGradient: "from-green-500 to-emerald-500",
        shadow: "shadow-blue-500/25",
        activeShadow: "shadow-green-500/25"
      };
    } else {
      return {
        label: isActive ? "Super Liked!" : "Super Like",
        icon: isActive ? Check : Sparkles,
        gradient: "from-orange-500 to-pink-500",
        activeGradient: "from-yellow-500 to-orange-500",
        shadow: "shadow-orange-500/25",
        activeShadow: "shadow-yellow-500/25"
      };
    }
  };

  const regularConfig = getButtonConfig("regular");
  const superConfig = getButtonConfig("super");

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ scale: 1.02, y: -5 }}
      whileTap={{ scale: 0.98 }}
      onClick={handleCardClick}
      transition={{ 
        duration: 0.4, 
        ease: [0.25, 0.46, 0.45, 0.94] 
      }}
      className={`relative cursor-pointer group ${
        selected 
          ? "bg-gradient-to-br from-purple-50 to-pink-50 ring-2 ring-purple-400/50" 
          : "bg-white/80 backdrop-blur-xl"
      } border border-white/40 rounded-3xl shadow-2xl shadow-purple-500/10 overflow-hidden transition-all duration-500`}
    >
      {/* Selection Glow Effect */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute inset-0 bg-gradient-to-br from-purple-400/10 to-pink-400/10 pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* Already Sent Popup */}
      <AnimatePresence>
        {showAlreadySent && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -20 }}
            className="absolute top-4 left-4 right-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-3 rounded-2xl shadow-lg z-50 backdrop-blur-md border border-white/20"
          >
            <div className="flex items-center justify-center gap-2 text-sm font-semibold">
              <Check className="w-4 h-4" />
              Match request already sent!
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Image Container with Enhanced Overlay */}
      <div className="relative h-80 w-full overflow-hidden">
        <motion.div
          animate={{ scale: selected ? 1.05 : 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative h-full w-full"
        >
          <Image
            src={image}
            alt={name}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-110"
            priority
          />
          
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          
          {/* Shine Effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
        </motion.div>

        {/* Fixed Like Button Animation */}
        <motion.button
          onClick={(e) => {
            e.stopPropagation();
            setLiked(!liked);
          }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          animate={{ 
            scale: liked ? 1.2 : 1,
          }}
          transition={{ 
            type: "spring", 
            stiffness: 400, 
            damping: 10
          }}
          className={`absolute top-4 right-4 backdrop-blur-md p-3 rounded-2xl shadow-lg ${
            liked 
              ? "bg-pink-500/20 border border-pink-500/30" 
              : "bg-white/20 border border-white/30"
          } transition-all duration-300`}
        >
          <motion.div
            key={liked ? "liked" : "unliked"}
            initial={{ scale: 0.8, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ 
              type: "spring", 
              stiffness: 500, 
              damping: 15
            }}
          >
            <Heart
              className={`w-6 h-6 ${
                liked 
                  ? "fill-pink-500 text-pink-500 drop-shadow-lg" 
                  : "text-white"
              } transition-all duration-300`}
            />
          </motion.div>
        </motion.button>

        {/* Location Badge */}
        <motion.div 
          className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-md text-white px-3 py-2 rounded-2xl border border-white/20"
          whileHover={{ scale: 1.05 }}
          transition={{ type: "spring", stiffness: 400 }}
        >
          <div className="flex items-center text-sm font-medium">
            <MapPin className="w-4 h-4 mr-2 text-pink-300" />
            {location}
          </div>
        </motion.div>
      </div>

      {/* Info Section */}
      <motion.div
        animate={{ y: selected ? -5 : 0 }}
        transition={{ duration: 0.3 }}
        className="p-6 relative"
      >
        {/* Name and Age */}
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            {name}, {age}
          </h2>
          
          {/* Selection Indicator */}
          <motion.div
            animate={{ 
              scale: selected ? 1 : 0.8,
              backgroundColor: selected ? "#8b5cf6" : "#e5e7eb"
            }}
            transition={{ duration: 0.3 }}
            className="w-3 h-3 rounded-full"
          />
        </div>

        {/* Bio with Smooth Expand/Collapse */}
        <div className="mb-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={showFullBio ? "full-bio" : "truncated-bio"}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <p className="text-gray-600 leading-relaxed text-sm break-words whitespace-normal">
                {showFullBio ? bio : truncatedBio}
              </p>
            </motion.div>
          </AnimatePresence>
          
          {bio.length > MAX_BIO_LENGTH && (
            <motion.button
              onClick={(e) => {
                e.stopPropagation();
                setShowFullBio(!showFullBio);
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center mt-3 text-purple-600 text-sm font-medium hover:text-purple-700 transition-colors"
            >
              {showFullBio ? (
                <>
                  Show less <ChevronUp className="w-4 h-4 ml-1" />
                </>
              ) : (
                <>
                  Read more <ChevronDown className="w-4 h-4 ml-1" />
                </>
              )}
            </motion.button>
          )}
        </div>

        {/* Match Buttons */}
        <motion.div
          initial={false}
          animate={{ 
            opacity: selected ? 1 : 0.7,
            y: selected ? 0 : 5
          }}
          className="flex gap-3 mt-4"
        >
          {/* Regular Match Button */}
          <motion.button
            onClick={(e) => {
              e.stopPropagation();
              handleMatchRequest("regular");
            }}
            whileHover={{ 
              scale: matchType === "none" ? 1.05 : 1,
              y: matchType === "none" ? -2 : 0
            }}
            whileTap={{ scale: matchType === "none" ? 0.95 : 1 }}
            disabled={matchType !== "none" && matchType !== "regular"}
            className={`flex-1 py-3 rounded-2xl font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 ${
              matchType === "regular"
                ? `bg-gradient-to-r ${regularConfig.activeGradient} text-white ${regularConfig.activeShadow} shadow-lg`
                : matchType === "none"
                ? `bg-gradient-to-r ${regularConfig.gradient} text-white ${regularConfig.shadow} shadow-lg hover:shadow-xl`
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            <motion.div
              key={matchType === "regular" ? "sent" : "default"}
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500 }}
            >
              <regularConfig.icon className="w-4 h-4" />
            </motion.div>
            {regularConfig.label}
          </motion.button>

          {/* Super Like Button */}
          <motion.button
            onClick={(e) => {
              e.stopPropagation();
              handleMatchRequest("super");
            }}
            whileHover={{ 
              scale: matchType === "none" ? 1.05 : 1,
              y: matchType === "none" ? -2 : 0
            }}
            whileTap={{ scale: matchType === "none" ? 0.95 : 1 }}
            disabled={matchType !== "none" && matchType !== "super"}
            className={`flex-1 py-3 rounded-2xl font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 ${
              matchType === "super"
                ? `bg-gradient-to-r ${superConfig.activeGradient} text-white ${superConfig.activeShadow} shadow-lg`
                : matchType === "none"
                ? `bg-gradient-to-r ${superConfig.gradient} text-white ${superConfig.shadow} shadow-lg hover:shadow-xl`
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            <motion.div
              key={matchType === "super" ? "sent" : "default"}
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500 }}
            >
              <superConfig.icon className="w-4 h-4" />
            </motion.div>
            {superConfig.label}
          </motion.button>
        </motion.div>
      </motion.div>

      {/* Border Glow Effect */}
      <div className={`absolute inset-0 rounded-3xl pointer-events-none ${
        selected 
          ? "bg-gradient-to-r from-purple-400/20 via-pink-400/20 to-purple-400/20" 
          : "group-hover:bg-gradient-to-r group-hover:from-purple-400/10 group-hover:via-pink-400/10 group-hover:to-purple-400/10"
      } transition-all duration-500`} />
    </motion.div>
  );
}