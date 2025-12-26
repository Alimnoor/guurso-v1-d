"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Heart, Sparkles } from "lucide-react";

const deenPosts = {
  hadith: [
    {
      id: 1,
      title: "The Importance of Good Character",
      text: "The Prophet ﷺ said: 'The best among you are those who have the best manners and character.' (Bukhari)",
      author: "Prophet Muhammad ﷺ",
    },
    {
      id: 2,
      title: "Smile as Charity",
      text: "The Prophet ﷺ said: 'Your smile for your brother is charity.' (Tirmidhi)",
      author: "Prophet Muhammad ﷺ",
    },
  ],
  quran: [
    {
      id: 3,
      title: "Kindness and Justice",
      text: "“Indeed, Allah commands you to render trusts to whom they are due and when you judge between people to judge with justice.” (Surah An-Nisa 4:58)",
      author: "Qur'an 4:58",
    },
    {
      id: 4,
      title: "Patience in Hardship",
      text: "“Indeed, Allah is with the patient.” (Surah Al-Baqarah 2:153)",
      author: "Qur'an 2:153",
    },
  ],
  morals: [
    {
      id: 5,
      title: "Helping Others",
      text: "Helping a fellow believer in need is among the greatest of good deeds. Always strive to be of benefit to others.",
      author: "Islamic Wisdom",
    },
    {
      id: 6,
      title: "Sincerity in Actions",
      text: "Intentions matter more than actions. Whatever you do, do it purely for the sake of Allah.",
      author: "Islamic Moral",
    },
  ],
};

export default function DeenPage() {
  const [activeCategory, setActiveCategory] = useState<"hadith" | "quran" | "morals">("hadith");

  const categories = [
    { key: "hadith", label: "Hadith", icon: <BookOpen className="w-5 h-5" /> },
    { key: "quran", label: "Qur’an", icon: <Sparkles className="w-5 h-5" /> },
    { key: "morals", label: "Morals", icon: <Heart className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen rounded-2xl bg-gradient-to-b from-emerald-50 via-white to-emerald-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors">
      <div className=" mx-auto px-0 py-2">
        {/* Header */}
        <motion.h1
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-3xl font-bold text-center text-emerald-700 dark:text-emerald-300"
        >
          Deen Community 🌙
        </motion.h1>
        <p className="text-center text-gray-600 dark:text-gray-400 mt-2">
          Share and reflect on Islamic wisdom with sincerity and respect.
        </p>

        {/* Category Tabs */}
        <motion.div
          className="flex justify-center mt-6 gap-3 flex-wrap"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {categories.map((cat) => (
            <motion.button
              key={cat.key}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveCategory(cat.key as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeCategory === cat.key
                  ? "bg-emerald-600 text-white shadow-lg"
                  : "bg-white/80 dark:bg-gray-800/60 text-gray-600 dark:text-gray-300 hover:bg-emerald-50 dark:hover:bg-gray-700"
              }`}
            >
              {cat.icon}
              {cat.label}
            </motion.button>
          ))}
        </motion.div>

        {/* Posts */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="mt-8 space-y-6"
          >
            {deenPosts[activeCategory].map((post) => (
              <motion.div
                key={post.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-white/80 dark:bg-gray-800/60 backdrop-blur-xl rounded-2xl p-2 shadow-md border border-gray-100 dark:border-gray-700"
              >
                <h3 className="text-lg font-semibold text-emerald-700 dark:text-emerald-300 mb-2">
                  {post.title}
                </h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{post.text}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-3 text-right">
                  — {post.author}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
