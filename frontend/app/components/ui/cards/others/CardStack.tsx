"use client";
import React, { useState } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  AnimatePresence,
  PanInfo,
} from "framer-motion";
import Image, {StaticImageData} from "next/image";
import { profiles, Profile, } from "../../../../data/Stackcarddata";



export default function CardStack() {
  const [cards, setCards] = useState(profiles);

  const handleSwipe = (direction: "left" | "right", id: number) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
    console.log(direction === "right" ? "Liked ❤️" : "Skipped ❌", id);
  };

  const reset = () => setCards(profiles);

  return (
    <div className="flex min-h-screen">
      <div className="relative w-full max-w-sm h-[520px]">
        <AnimatePresence>
          {cards.map((profile, index) => (
            <SwipeableCard
              key={profile.id}
              profile={profile}
              onSwipe={handleSwipe}
              index={index}
            />
          ))}
        </AnimatePresence>
      </div>
      <button
        onClick={reset}
        className="absolute bottom-8 bg-black text-white px-4 py-2 rounded-md hover:bg-gray-800 transition"
      >
        Reset
      </button>
    </div>
  );
}

interface SwipeableCardProps {
  profile: Profile;
  onSwipe: (direction: "left" | "right", id: number) => void;
  index: number;
}

function SwipeableCard({ profile, onSwipe, index }: SwipeableCardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const opacity = useTransform(x, [-250, 0, 250], [0, 1, 0]);
  const borderColor = useTransform(x, [-150, 0, 150], ["#ef4444", "#e5e7eb", "#22c55e"]);
  const [direction, setDirection] = useState<"left" | "right" | null>(null);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const offsetX = info.offset.x;
    const velocityX = info.velocity.x;
    const threshold = 120;

    if (offsetX > threshold || velocityX > 500) {
      setDirection("right");
      onSwipe("right", profile.id);
    } else if (offsetX < -threshold || velocityX < -500) {
      setDirection("left");
      onSwipe("left", profile.id);
    }
  };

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
        zIndex: 10 - index,
      }}
      onDragEnd={handleDragEnd}
      whileTap={{ scale: 0.97 }}
      initial={{ scale: 0.95, opacity: 0, y: 50 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{
        x: direction === "left" ? -500 : 500,
        opacity: 0,
        rotate: direction === "left" ? -25 : 25,
        transition: { duration: 0.45, ease: "easeInOut" },
      }}
      transition={{
        type: "spring",
        stiffness: 180,
        damping: 16,
        mass: 0.8,
      }}
      className="absolute w-full cursor-grab active:cursor-grabbing rounded-2xl overflow-hidden shadow-xl border-[6px] bg-white"
    >
      <div className="relative h-[460px] w-full">
        <Image
          src={profile.image}
          alt={profile.name}
          fill
          draggable={false}
          className="object-cover"
          sizes="(max-width: 400px) 100vw, 400px"
          priority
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
