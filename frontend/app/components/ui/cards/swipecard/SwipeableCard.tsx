import React, { useState } from "react";
import Image from "next/image";
import { Profile } from "../../../../data/Stackcarddata";
import { Nope, Like } from "./NopeLike"; 
import {
  motion,
  useMotionValue,
  useTransform,
  AnimatePresence,
  PanInfo,
} from "framer-motion";
// Props interface for individual swipeable cards
interface SwipeableCardProps {
  profile: Profile;
  onSwipe: (direction: "left" | "right", id: number) => void;
  index: number;
  activeSwipe: {id: number, direction: "left" | "right"} | null;
  buttonAnimation: {type: "nope" | "like" | null};
}

export default function SwipeableCard({ profile, onSwipe, index, activeSwipe, buttonAnimation }: SwipeableCardProps) {
  // Motion values for drag-based animations
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const opacity = useTransform(x, [-250, 0, 250], [0, 1, 0]);
  const borderColor = useTransform(x, [-150, 0, 150], ["#ef4444", "#e5e7eb", "#22c55e"]);
  
  // State management for card animations
  const [direction, setDirection] = useState<"left" | "right" | null>(null);
  const [isExiting, setIsExiting] = useState(false);

  // Transform for like/nope indicators during drag
  const nopeOpacity = useTransform(x, [-50, -100], [0, 1]);
  const likeOpacity = useTransform(x, [50, 100], [0, 1]);

  // Handle drag end for swipe detection
  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (isExiting) return;
    
    const offsetX = info.offset.x;
    const velocityX = info.velocity.x;
    const threshold = 120;

    if (offsetX > threshold || velocityX > 500) {
      triggerSwipe("right");
    } else if (offsetX < -threshold || velocityX < -500) {
      triggerSwipe("left");
    }
  };

  // Trigger swipe animation and removal
  const triggerSwipe = (swipeDirection: "left" | "right") => {
    setIsExiting(true);
    setDirection(swipeDirection);
    setTimeout(() => {
      onSwipe(swipeDirection, profile.id);
    }, 500); // Consistent timing for both directions
  };

  // Handle button-triggered swipes
  React.useEffect(() => {
    if (activeSwipe && activeSwipe.id === profile.id && index === 0 && !isExiting) {
      setIsExiting(true);
      setDirection(activeSwipe.direction);
      
      // Use setTimeout to ensure the exit animation plays before removal
      setTimeout(() => {
        onSwipe(activeSwipe.direction, profile.id);
      }, 500); // Consistent timing for both directions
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
        x,
        rotate,
        opacity,
        borderColor,
        zIndex: 10 - index, // Stack cards with proper z-index
      }}
      onDragEnd={handleDragEnd}
      whileTap={{ scale: 0.97 }} // Scale down when pressed
      initial={{ scale: 0.95, opacity: 0, y: 50 }} // Entry animation
      animate={{ 
        scale: 1,
        opacity: shouldExit ? 0 : 1,
        y: 0,
        // Clean swipe animations - no zigzag
        x: shouldExit ? (direction === "left" ? -500 : 500) : 0,
        rotate: shouldExit ? (direction === "left" ? -25 : 25) : 0,
      }}
      exit={{
        x: direction === "left" ? -500 : 500,
        opacity: 0,
        rotate: direction === "left" ? -25 : 25,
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
      {/* Nope Indicator - shows during drag or nope button press */}
        <Nope nopeOpacity={nopeOpacity} shouldExit={shouldExit} direction={direction} />

      {/* Like Indicator - shows during drag or like button press */}
        <Like likeOpacity={likeOpacity} shouldExit={shouldExit} direction={direction} />

      

      {/* Swipe Direction Arrow - animated during button presses */}
      <AnimatePresence>
        {shouldExit && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20 ${
              direction === "left" ? "text-red-500" : "text-green-500"
            }`}
          >
            <motion.div 
              animate={{
                x: direction === "left" ? [-50, -80, -50] : [50, 80, 50],
              }}
              transition={{
                duration: 0.6,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="text-6xl"
            >
              {direction === "left" ? "←" : "→"}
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
          priority={index === 0} // Prioritize loading top card
        />
        {/* Gradient overlay for text readability */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-b from-transparent via-black/60 to-black p-4 text-white">
          <h2 className="text-lg font-semibold">
            {profile.name}, <span className="font-medium">{profile.age}</span>
          </h2>
          <p className="text-sm text-gray-200">{profile.location}</p>
        </div>
      </div>
      {/* <p className="p-4 text-gray-700 text-sm">{profile.bio}</p> */}
    </motion.div>
  );
}