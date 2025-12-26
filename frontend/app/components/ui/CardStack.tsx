"use client";
import React, { useState } from "react";
import { motion, useMotionValue, useTransform, AnimatePresence } from "framer-motion";
import ProfileCard from "./ProfileCard";

// ✅ Import test images
import a1 from "@/public/images/1.webp";
import a2 from "@/public/images/ali.jpg";
import a3 from "@/public/images/2.jpg";
import a4 from "@/public/images/3.jpg";

interface Profile {
  id: number;
  name: string;
  age: number;
  location: string;
  bio: string;
  image: any;
}

const profiles: Profile[] = [
  {
    id: 1,
    name: "Aaliyah",
    age: 25,
    location: "Nairobi, Kenya",
    bio: "Adventurous soul who loves travel, food, and good vibes 🌍",
    image: a3,
  },
  {
    id: 2,
    name: "Ali",
    age: 27,
    location: "Mombasa, Kenya",
    bio: "Beach lover 🏖️ | Musician | Always chasing sunsets 🌅",
    image: a2,
  },
  {
    id: 3,
    name: "Zainab",
    age: 23,
    location: "Kisumu, Kenya",
    bio: "Dreamer 🌸 | Student | Love deep conversations & chai ☕",
    image: a4,
  },
  {
    id: 4,
    name: "Brian",
    age: 29,
    location: "Eldoret, Kenya",
    bio: "Lover of nature 🌿, morning runs, and deep talks 🌙",
    image: a1,
  },
];

export default function CardStack() {
  const [cards, setCards] = useState(profiles);

  const handleSwipe = (direction: "left" | "right", id: number) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
    console.log(direction === "right" ? "Liked ❤️" : "Skipped ❌", id);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-pink-100 via-white to-blue-100 p-4">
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
  const rotate = useTransform(x, [-200, 200], [-20, 20]);
  const opacity = useTransform(x, [-200, 0, 200], [0, 1, 0]);

  const handleDragEnd = (_: any, info: any) => {
    if (info.offset.x > 120) {
      onSwipe("right", profile.id);
    } else if (info.offset.x < -120) {
      onSwipe("left", profile.id);
    }
  };

  return (
    <motion.div
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      style={{ x, rotate, opacity, zIndex: 10 - index }}
      onDragEnd={handleDragEnd}
      whileTap={{ scale: 0.97 }}
      exit={{
        x: x.get() > 0 ? 500 : -500,
        opacity: 0,
        transition: { duration: 0.4 },
      }}
      className="absolute w-full cursor-grab active:cursor-grabbing"
    >
      <ProfileCard
        name={profile.name}
        age={profile.age}
        location={profile.location}
        bio={profile.bio}
        image={profile.image}
      />
    </motion.div>
  );
}
