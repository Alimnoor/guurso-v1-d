"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import Image, { StaticImageData } from "next/image";
import { Heart, MapPin } from "lucide-react";

interface ProfileCardProps {
  name: string;
  age: number;
  location: string;
  bio: string;
  image: string | StaticImageData;
}

export default function ProfileCard({
  name,
  age,
  location,
  bio,
  image,
}: ProfileCardProps) {
  const [liked, setLiked] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="relative bg-white/70 backdrop-blur-xl border border-white/30 rounded-2xl shadow-lg overflow-hidden"
    >
      {/* Image */}
      <div className="relative h-80 w-full">
        <Image
          src={image}
          alt={name}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
        <motion.button
          onClick={() => setLiked(!liked)}
          whileTap={{ scale: 0.85 }}
          animate={{ scale: liked ? 1.2 : 1 }}
          transition={{ type: "spring", stiffness: 300 }}
          className="absolute bottom-4 right-4 bg-white/20 backdrop-blur-md p-3 rounded-full shadow-md"
        >
          <Heart
            className={`w-6 h-6 ${
              liked ? "fill-pink-500 text-pink-500" : "text-white"
            } transition-all duration-300`}
          />
        </motion.button>
      </div>

      {/* Info */}
      <div className="p-5">
        <h2 className="text-xl font-semibold text-gray-800">
          {name}, {age}
        </h2>
        <div className="flex items-center mt-1 text-gray-500 text-sm">
          <MapPin className="w-4 h-4 mr-1 text-pink-500" />
          {location}
        </div>
        <p className="text-gray-600 mt-3 text-sm leading-relaxed">{bio}</p>
      </div>
    </motion.div>
  );
}
