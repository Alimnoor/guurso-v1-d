"use client";
import React, { useState } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  AnimatePresence,
  PanInfo,
} from "framer-motion";
import Image, { StaticImageData } from "next/image";
import { profiles, Profile } from "../../../../data/Stackcarddata";
import { Nope, Like } from "../swipecard/NopeLike";

// Type for tracking swiped cards history (for rewind functionality)
interface SwipedCard {
  profile: Profile;
  direction: "left" | "right" | "up";
}

export default function CardStack() {
  // State management
  const [cards, setCards] = useState(profiles); // Current stack of cards
  const [swipedCards, setSwipedCards] = useState<SwipedCard[]>([]); // History for rewind
  const [activeSwipe, setActiveSwipe] = useState<{ id: number, direction: "left" | "right" | "up" } | null>(null); // Track active swipe animation
  const [buttonAnimation, setButtonAnimation] = useState<{ type: "rewind" | "nope" | "superlike" | "like" | "match" | null }>({ type: null }); // Button animation state
  const [superLikeCount, setSuperLikeCount] = useState(5); // Super like counter

  // Handle card swipe completion
  const handleSwipe = (direction: "left" | "right" | "up", id: number) => {
    const swipedProfile = cards.find(c => c.id === id);
    if (swipedProfile) {
      setSwipedCards(prev => [...prev, { profile: swipedProfile, direction }]);
      
      // Decrease super like count if used
      if (direction === "up") {
        setSuperLikeCount(prev => Math.max(0, prev - 1));
      }
    }
    setCards((prev) => prev.filter((c) => c.id !== id));
    setActiveSwipe(null);
    console.log(direction === "right" ? "Liked ❤️" : direction === "up" ? "Super Liked ⭐" : "Skipped ❌", id);
  };

  // Rewind functionality - bring back the last swiped card
  const handleRewind = () => {
    if (swipedCards.length === 0) return;

    const lastSwiped = swipedCards[swipedCards.length - 1];
    setSwipedCards(prev => prev.slice(0, -1));
    setCards(prev => [lastSwiped.profile, ...prev]);
    
    // Restore super like count if it was a super like
    if (lastSwiped.direction === "up") {
      setSuperLikeCount(prev => prev + 1);
    }
    
    console.log("Rewind ↺", lastSwiped.profile.id);
  };

  // Nope button handler - clean left swipe
  const handleNope = () => {
    if (cards.length === 0) return;
    const topCard = cards[0];

    // Trigger button animation
    setButtonAnimation({ type: "nope" });
    setTimeout(() => setButtonAnimation({ type: null }), 600);

    setActiveSwipe({ id: topCard.id, direction: "left" });
  };

  // Like button handler - clean right swipe
  const handleLike = () => {
    if (cards.length === 0) return;
    const topCard = cards[0];

    // Trigger button animation
    setButtonAnimation({ type: "like" });
    setTimeout(() => setButtonAnimation({ type: null }), 600);

    setActiveSwipe({ id: topCard.id, direction: "right" });
  };

  // Super Like button handler - swipe up
  const handleSuperLike = () => {
    if (cards.length === 0 || superLikeCount === 0) return;
    const topCard = cards[0];

    // Trigger button animation
    setButtonAnimation({ type: "superlike" });
    setTimeout(() => setButtonAnimation({ type: null }), 600);

    setActiveSwipe({ id: topCard.id, direction: "up" });
  };

  // Match Request button handler
  const handleMatchRequest = () => {
    if (cards.length === 0) return;
    
    // Trigger button animation
    setButtonAnimation({ type: "match" });
    setTimeout(() => setButtonAnimation({ type: null }), 600);
    
    console.log("Match Request 💌");
    // You can implement match request logic here
  };

  return (
    <div className="flex flex-col items-center justify-center h-auto  p-2">
      {/* Card Stack Container */}
      <div className="relative w-full max-w-sm h-[480px] mb-2">
        <AnimatePresence>
          {cards.map((profile, index) => (
            <SwipeableCard
              key={profile.id}
              profile={profile}
              onSwipe={handleSwipe}
              index={index}
              activeSwipe={activeSwipe}
              buttonAnimation={buttonAnimation}
              superLikeCount={superLikeCount}
            />
          ))}
        </AnimatePresence>

        {/* Empty State - shown when no cards left */}
        {cards.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 flex items-center justify-center bg-white rounded-2xl shadow-lg border-2 border-dashed border-gray-300"
          >
            <div className="text-center p-8">
              <div className="text-6xl mb-4">😢</div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                No more profiles
              </h3>
            </div>
          </motion.div>
        )}
      </div>

      {/* Curved Action Buttons Container */}
      <div className="relative flex items-center justify-center  mt-0">
        <div className="flex items-end gap-1 relative z-10">
          
          {/* Rewind Button - Left Small */}
          <motion.button
            onClick={handleRewind}
            disabled={swipedCards.length === 0}
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
            className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-400 to-gray-600 shadow-lg flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed relative transform -translate-y-1"
          >
            <motion.svg 
              className="w-5 h-5 text-white" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0019 16V8a1 1 0 00-1.6-.8l-5.333 4zM4.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0011 16V8a1 1 0 00-1.6-.8l-5.334 4z" />
            </motion.svg>
          </motion.button>

          {/* Nope Button - Left Medium */}
          <motion.button
            onClick={handleNope}
            disabled={cards.length === 0}
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.1 }}
            className="w-16 h-16 rounded-full bg-gradient-to-br from-red-400 to-red-600 shadow-lg flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed relative"
            animate={{
              scale: buttonAnimation.type === "nope" ? [1, 1.1, 1, 1.05, 1] : 1,
            }}
            transition={{ duration: 0.6 }}
          >
            <motion.span 
              className="text-white text-2xl font-bold"
              animate={{
                scale: buttonAnimation.type === "nope" ? [1, 1.3, 1, 1.2, 1] : 1,
              }}
              transition={{ duration: 0.6 }}
            >
              ✕
            </motion.span>
          </motion.button>

          {/* Super Like Button - Center Large with Counter */}
          <div className="relative mx-2">
            <motion.button
              onClick={handleSuperLike}
              disabled={cards.length === 0 || superLikeCount === 0}
              whileTap={{ scale: 0.9 }}
              whileHover={{ scale: 1.15 }}
              className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 shadow-lg flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed relative z-20"
              animate={{
                scale: buttonAnimation.type === "superlike" ? [1, 1.2, 1, 1.1, 1] : 1,
              }}
              transition={{ duration: 0.6 }}
            >
              <motion.svg 
                className="w-10 h-10 text-white" 
                fill="currentColor" 
                viewBox="0 0 24 24"
                animate={{
                  scale: buttonAnimation.type === "superlike" ? [1, 1.4, 1, 1.2, 1] : 1,
                }}
                transition={{ duration: 0.6 }}
              >
                <path d="M17.63 5.84C17.27 5.33 16.67 5 16 5L5 5.01C3.9 5.01 3 5.9 3 7v10c0 1.1.9 1.99 2 1.99L16 19c.67 0 1.27-.33 1.63-.84L22 12l-4.37-6.16z"/>
              </motion.svg>
              
              {/* Super Like Counter */}
              <div className="absolute -top-1 -right-1 bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold border-2 border-white">
                {superLikeCount}
              </div>
            </motion.button>
          </div>

          {/* Like Button - Right Medium */}
          <motion.button
            onClick={handleLike}
            disabled={cards.length === 0}
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.1 }}
            className="w-16 h-16 rounded-full bg-gradient-to-br from-green-400 to-green-600 shadow-lg flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed relative"
            animate={{
              scale: buttonAnimation.type === "like" ? [1, 1.1, 1, 1.05, 1] : 1,
            }}
            transition={{ duration: 0.6 }}
          >
            <motion.span 
              className="text-white text-2xl font-bold"
              animate={{
                scale: buttonAnimation.type === "like" ? [1, 1.3, 1, 1.2, 1] : 1,
              }}
              transition={{ duration: 0.6 }}
            >
              ♥
            </motion.span>
          </motion.button>

          {/* Match Request Button - Right Small */}
          <motion.button
            onClick={handleMatchRequest}
            disabled={cards.length === 0}
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
            className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 shadow-lg flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed relative transform -translate-y-1"
            animate={{
              scale: buttonAnimation.type === "match" ? [1, 1.1, 1, 1.05, 1] : 1,
            }}
            transition={{ duration: 0.6 }}
          >
            <motion.svg 
              className="w-5 h-5 text-white" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
              animate={{
                scale: buttonAnimation.type === "match" ? [1, 1.3, 1, 1.2, 1] : 1,
              }}
              transition={{ duration: 0.6 }}
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </motion.svg>
          </motion.button>
        </div>

        {/* Background Glow Effects */}
        <AnimatePresence>
          {buttonAnimation.type === "nope" && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="absolute left-1/4 top-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-red-200 rounded-full blur-xl opacity-60 z-0"
            />
          )}
          {buttonAnimation.type === "superlike" && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-yellow-200 rounded-full blur-xl opacity-60 z-0"
            />
          )}
          {buttonAnimation.type === "like" && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="absolute left-3/4 top-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-green-200 rounded-full blur-xl opacity-60 z-0"
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// Props interface for individual swipeable cards
interface SwipeableCardProps {
  profile: Profile;
  onSwipe: (direction: "left" | "right" | "up", id: number) => void;
  index: number;
  activeSwipe: { id: number, direction: "left" | "right" | "up" } | null;
  buttonAnimation: { type: "rewind" | "nope" | "superlike" | "like" | "match" | null };
  superLikeCount: number;
}

function SwipeableCard({ profile, onSwipe, index, activeSwipe, buttonAnimation, superLikeCount }: SwipeableCardProps) {
  // Motion values for drag-based animations
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const opacity = useTransform(x, [-250, 0, 250], [0, 1, 0]);
  const borderColor = useTransform(x, [-150, 0, 150], ["#ef4444", "#e5e7eb", "#22c55e"]);
  
  // Super like specific transforms
  const superLikeOpacity = useTransform(y, [-50, -100], [0, 1]);

  // State management for card animations
  const [direction, setDirection] = useState<"left" | "right" | "up" | null>(null);
  const [isExiting, setIsExiting] = useState(false);

  // Transform for like/nope indicators during drag
  const nopeOpacity = useTransform(x, [-50, -100], [0, 1]);
  const likeOpacity = useTransform(x, [50, 100], [0, 1]);

  // Handle drag end for swipe detection
  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (isExiting) return;

    const offsetX = info.offset.x;
    const offsetY = info.offset.y;
    const velocityX = info.velocity.x;
    const velocityY = info.velocity.y;
    const threshold = 120;

    // Check for super like (swipe up)
    if (offsetY < -threshold || velocityY < -500) {
      if (superLikeCount > 0) {
        triggerSwipe("up");
      }
    }
    // Check for right swipe
    else if (offsetX > threshold || velocityX > 500) {
      triggerSwipe("right");
    }
    // Check for left swipe
    else if (offsetX < -threshold || velocityX < -500) {
      triggerSwipe("left");
    }
  };

  // Trigger swipe animation and removal
  const triggerSwipe = (swipeDirection: "left" | "right" | "up") => {
    setIsExiting(true);
    setDirection(swipeDirection);
    setTimeout(() => {
      onSwipe(swipeDirection, profile.id);
    }, 500);
  };

  // Handle button-triggered swipes
  React.useEffect(() => {
    if (activeSwipe && activeSwipe.id === profile.id && index === 0 && !isExiting) {
      setIsExiting(true);
      setDirection(activeSwipe.direction);

      setTimeout(() => {
        onSwipe(activeSwipe.direction, profile.id);
      }, 500);
    }
  }, [activeSwipe, profile.id, index, isExiting, onSwipe]);

  // Determine if this card should show exit animation
  const shouldExit = isExiting || (activeSwipe?.id === profile.id && index === 0);

  return (
    <motion.div
      drag
      dragElastic={0.5}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      style={{
        x,
        y,
        rotate,
        opacity,
        borderColor,
        zIndex: 10 - index,
      }}
      onDragEnd={handleDragEnd}
      whileTap={{ scale: 0.97 }}
      initial={{ scale: 0.95, opacity: 0, y: 50 }}
      animate={{
        scale: 1,
        opacity: shouldExit ? 0 : 1,
       
        x: shouldExit ? (direction === "left" ? -500 : direction === "right" ? 500 : 0) : 0,
        y: shouldExit ? (direction === "up" ? -500 : 0) : 0,
        rotate: shouldExit ? (direction === "left" ? -25 : direction === "right" ? 25 : 0) : 0,
      }}
      exit={{
        x: direction === "left" ? -500 : direction === "right" ? 500 : 0,
        y: direction === "up" ? -500 : 0,
        opacity: 0,
        rotate: direction === "left" ? -25 : direction === "right" ? 25 : 0,
        transition: { duration: 0.5, ease: "easeInOut" },
      }}
      transition={{
        type: "spring",
        stiffness: 180,
        damping: 16,
        mass: 0.8,
      }}
      className="absolute w-full cursor-grab active:cursor-grabbing rounded-2xl overflow-hidden shadow-xl border-[6px] bg-white"
    >
      {/* Nope Indicator */}
      <motion.div
        style={{ opacity: shouldExit ? (direction === "left" ? 1 : 0) : nopeOpacity }}
        className="absolute top-8 right-8 z-20"
        animate={{
          scale: shouldExit && direction === "left" ? [0.8, 1.2, 1] : 1,
        }}
        transition={{ duration: 0.3 }}
      >
        <div className="px-6 py-3 bg-red-500 rounded-full shadow-lg">
          <span className="text-white font-bold text-xl">NOPE</span>
        </div>
      </motion.div>

      {/* Like Indicator */}
      <motion.div
        style={{ opacity: shouldExit ? (direction === "right" ? 1 : 0) : likeOpacity }}
        className="absolute top-8 left-8 z-20"
        animate={{
          scale: shouldExit && direction === "right" ? [0.8, 1.2, 1] : 1,
        }}
        transition={{ duration: 0.3 }}
      >
        <div className="px-6 py-3 bg-green-500 rounded-full shadow-lg">
          <span className="text-white font-bold text-xl">LIKE</span>
        </div>
      </motion.div>

      {/* Super Like Indicator */}
      <motion.div
        style={{ opacity: shouldExit ? (direction === "up" ? 1 : 0) : superLikeOpacity }}
        className="absolute top-8 left-1/2 transform -translate-x-1/2 z-20"
        animate={{
          scale: shouldExit && direction === "up" ? [0.8, 1.2, 1] : 1,
        }}
        transition={{ duration: 0.3 }}
      >
        <div className="px-6 py-3 bg-yellow-500 rounded-full shadow-lg flex items-center gap-2">
          <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.63 5.84C17.27 5.33 16.67 5 16 5L5 5.01C3.9 5.01 3 5.9 3 7v10c0 1.1.9 1.99 2 1.99L16 19c.67 0 1.27-.33 1.63-.84L22 12l-4.37-6.16z"/>
          </svg>
          <span className="text-white font-bold text-xl">SUPER LIKE</span>
        </div>
      </motion.div>

      {/* Swipe Direction Arrow */}
      <AnimatePresence>
        {shouldExit && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20 ${
              direction === "left" ? "text-red-500" : 
              direction === "right" ? "text-green-500" : 
              "text-yellow-500"
            }`}
          >
            <motion.div
              animate={{
                x: direction === "left" ? [-50, -80, -50] : direction === "right" ? [50, 80, 50] : 0,
                y: direction === "up" ? [-50, -80, -50] : 0,
              }}
              transition={{
                duration: 0.6,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="text-6xl"
            >
              {direction === "left" ? "←" : direction === "right" ? "→" : "↑"}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Card Content */}
      <div className="relative h-[460px] w-full">
        <Image
          src={profile.image}
          alt={profile.name}
          fill
          draggable={false}
          className="object-cover"
          sizes="(max-width: 400px) 100vw, 400px"
          priority={index === 0}
        />
        {/* Super Like Overlay Effect */}
        <AnimatePresence>
          {buttonAnimation.type === "superlike" && index === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-gradient-to-b from-yellow-400/20 to-yellow-600/40 z-10"
            />
          )}
        </AnimatePresence>
        
        {/* Gradient overlay for text readability */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-b from-transparent via-black/60 to-black p-4 text-white z-10">
          <h2 className="text-lg font-semibold">
            {profile.name}, <span className="font-medium">{profile.age}</span>
          </h2>
          <p className="text-sm text-gray-200">{profile.location}</p>
        </div>
      </div>
    </motion.div>
  );
}