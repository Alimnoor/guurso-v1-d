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

// Add type for swiped cards history
interface SwipedCard {
  profile: Profile;
  direction: "left" | "right";
}

export default function CardStack() {
  const [cards, setCards] = useState(profiles);
  const [swipedCards, setSwipedCards] = useState<SwipedCard[]>([]);
  const [activeSwipe, setActiveSwipe] = useState<{id: number, direction: "left" | "right"} | null>(null);

  const handleSwipe = (direction: "left" | "right", id: number) => {
    const swipedProfile = cards.find(c => c.id === id);
    if (swipedProfile) {
      setSwipedCards(prev => [...prev, { profile: swipedProfile, direction }]);
    }
    setCards((prev) => prev.filter((c) => c.id !== id));
    setActiveSwipe(null);
    console.log(direction === "right" ? "Liked ❤️" : "Skipped ❌", id);
  };

  const handleRewind = () => {
    if (swipedCards.length === 0) return;
    
    const lastSwiped = swipedCards[swipedCards.length - 1];
    setSwipedCards(prev => prev.slice(0, -1));
    setCards(prev => [lastSwiped.profile, ...prev]);
    console.log("Rewind ↺", lastSwiped.profile.id);
  };

  const handleNope = () => {
    if (cards.length === 0) return;
    const topCard = cards[0];
    setActiveSwipe({ id: topCard.id, direction: "left" });
    // The actual removal will happen in the card component's onAnimationComplete
  };

  const handleLike = () => {
    if (cards.length === 0) return;
    const topCard = cards[0];
    setActiveSwipe({ id: topCard.id, direction: "right" });
    // The actual removal will happen in the card component's onAnimationComplete
  };

  const reset = () => {
    setCards(profiles);
    setSwipedCards([]);
    setActiveSwipe(null);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-4">
      <div className="relative w-full max-w-sm h-[520px] mb-8">
        <AnimatePresence>
          {cards.map((profile, index) => (
            <SwipeableCard
              key={profile.id}
              profile={profile}
              onSwipe={handleSwipe}
              index={index}
              activeSwipe={activeSwipe}
            />
          ))}
        </AnimatePresence>
        
        {/* Empty state */}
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
              <p className="text-gray-500 mb-4">
                You've seen everyone! Reset to start over.
              </p>
            </div>
          </motion.div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-6 items-center">
        {/* Rewind Button */}
        <motion.button
          onClick={handleRewind}
          disabled={swipedCards.length === 0}
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.05 }}
          className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-400 to-gray-600 shadow-lg flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0019 16V8a1 1 0 00-1.6-.8l-5.333 4zM4.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0011 16V8a1 1 0 00-1.6-.8l-5.334 4z" />
          </svg>
        </motion.button>

        {/* Nope Button */}
        <motion.button
          onClick={handleNope}
          disabled={cards.length === 0}
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.1 }}
          className="w-20 h-20 rounded-full bg-gradient-to-br from-red-400 to-red-600 shadow-lg flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span className="text-white text-3xl font-bold">✕</span>
        </motion.button>

        {/* Like Button */}
        <motion.button
          onClick={handleLike}
          disabled={cards.length === 0}
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.1 }}
          className="w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-green-600 shadow-lg flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span className="text-white text-3xl font-bold">♥</span>
        </motion.button>
      </div>

      {/* Reset Button */}
      <motion.button
        onClick={reset}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="mt-8 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-full shadow-lg hover:shadow-xl transition-all font-semibold"
      >
        Reset Stack
      </motion.button>

      {/* Stats */}
      <div className="mt-4 text-sm text-gray-600">
        {cards.length} cards left • {swipedCards.length} swiped
      </div>
    </div>
  );
}

interface SwipeableCardProps {
  profile: Profile;
  onSwipe: (direction: "left" | "right", id: number) => void;
  index: number;
  activeSwipe: {id: number, direction: "left" | "right"} | null;
}

function SwipeableCard({ profile, onSwipe, index, activeSwipe }: SwipeableCardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const opacity = useTransform(x, [-250, 0, 250], [0, 1, 0]);
  const borderColor = useTransform(x, [-150, 0, 150], ["#ef4444", "#e5e7eb", "#22c55e"]);
  const [direction, setDirection] = useState<"left" | "right" | null>(null);
  const [isExiting, setIsExiting] = useState(false);

  // Transform for like/nope indicators
  const nopeOpacity = useTransform(x, [-50, -100], [0, 1]);
  const likeOpacity = useTransform(x, [50, 100], [0, 1]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (isExiting) return;
    
    const offsetX = info.offset.x;
    const velocityX = info.velocity.x;
    const threshold = 120;

    if (offsetX > threshold || velocityX > 500) {
      setIsExiting(true);
      setDirection("right");
      onSwipe("right", profile.id);
    } else if (offsetX < -threshold || velocityX < -500) {
      setIsExiting(true);
      setDirection("left");
      onSwipe("left", profile.id);
    }
  };

  // Handle button-triggered swipes
  React.useEffect(() => {
    if (activeSwipe && activeSwipe.id === profile.id && index === 0 && !isExiting) {
      setIsExiting(true);
      setDirection(activeSwipe.direction);
      // Use setTimeout to ensure the exit animation plays before removal
      setTimeout(() => {
        onSwipe(activeSwipe.direction, profile.id);
      }, 300);
    }
  }, [activeSwipe, profile.id, index, isExiting, onSwipe]);

  // Determine if this card should show exit animation
  const shouldExit = isExiting || (activeSwipe?.id === profile.id && index === 0);

  return (
    <motion.div
      drag="x"
      dragElastic={0.5}
      dragConstraints={{ left: 0, right: 0 }}
      style={{
        x: shouldExit ? (direction === "left" ? -500 : 500) : x,
        rotate: shouldExit ? (direction === "left" ? -25 : 25) : rotate,
        opacity: shouldExit ? 0 : opacity,
        borderColor: shouldExit ? (direction === "left" ? "#ef4444" : "#22c55e") : borderColor,
        zIndex: 10 - index,
      }}
      onDragEnd={handleDragEnd}
      whileTap={{ scale: shouldExit ? 1 : 0.97 }}
      initial={{ scale: 0.95, opacity: 0, y: 50 }}
      animate={{ 
        scale: shouldExit ? 1 : 1,
        opacity: shouldExit ? 0 : 1,
        y: shouldExit ? 0 : 0,
        x: shouldExit ? (direction === "left" ? -500 : 500) : 0,
      }}
      exit={{
        x: direction === "left" ? -500 : 500,
        opacity: 0,
        rotate: direction === "left" ? -25 : 25,
        transition: { duration: 0.3, ease: "easeInOut" },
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
        className="absolute top-8 left-8 z-20"
      >
        <div className="px-6 py-3 bg-red-500 rounded-full shadow-lg">
          <span className="text-white font-bold text-xl">NOPE</span>
        </div>
      </motion.div>

      {/* Like Indicator */}
      <motion.div
        style={{ opacity: shouldExit ? (direction === "right" ? 1 : 0) : likeOpacity }}
        className="absolute top-8 right-8 z-20"
      >
        <div className="px-6 py-3 bg-green-500 rounded-full shadow-lg">
          <span className="text-white font-bold text-xl">LIKE</span>
        </div>
      </motion.div>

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
        {/* Gradient overlay */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4 text-white">
          <h2 className="text-lg font-semibold">
            {profile.name}, <span className="font-medium">{profile.age}</span>
          </h2>
          <p className="text-sm text-gray-200">{profile.location}</p>
        </div>
      </div>
      <p className="p-4 text-gray-700 text-sm">{profile.bio}</p>
    </motion.div>
  );
}