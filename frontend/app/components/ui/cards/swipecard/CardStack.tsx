import React, { useState } from "react";
import {
  motion,
  AnimatePresence,
} from "framer-motion";

import { profiles, Profile } from "../../../../data/Stackcarddata";
import SwipeableCard from "./SwipeableCard";

// Type for tracking swiped cards history (for rewind functionality)
interface SwipedCard {
  profile: Profile;
  direction: "left" | "right";
}

export default function CardStack() {
  // State management
  const [cards, setCards] = useState(profiles); // Current stack of cards
  const [swipedCards, setSwipedCards] = useState<SwipedCard[]>([]); // History for rewind
  const [activeSwipe, setActiveSwipe] = useState<{id: number, direction: "left" | "right"} | null>(null); // Track active swipe animation
  const [buttonAnimation, setButtonAnimation] = useState<{type: "nope" | "like" | null}>({ type: null }); // Button animation state

  // Handle card swipe completion
  const handleSwipe = (direction: "left" | "right", id: number) => {
    const swipedProfile = cards.find(c => c.id === id);
    if (swipedProfile) {
      setSwipedCards(prev => [...prev, { profile: swipedProfile, direction }]);
    }
    setCards((prev) => prev.filter((c) => c.id !== id));
    setActiveSwipe(null);
    console.log(direction === "right" ? "Liked ❤️" : "Skipped ❌", id);
  };

  // Rewind functionality - bring back the last swiped card
  const handleRewind = () => {
    if (swipedCards.length === 0) return;
    
    const lastSwiped = swipedCards[swipedCards.length - 1];
    setSwipedCards(prev => prev.slice(0, -1));
    setCards(prev => [lastSwiped.profile, ...prev]);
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

  // Reset the entire stack
  const reset = () => {
    setCards(profiles);
    setSwipedCards([]);
    setActiveSwipe(null);
    setButtonAnimation({ type: null });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-4">
      {/* Card Stack Container */}
      <div className="relative w-full max-w-sm h-[520px] mb-8">
        <AnimatePresence>
          {cards.map((profile, index) => (
            <SwipeableCard
              key={profile.id}
              profile={profile}
              onSwipe={handleSwipe}
              index={index}
              activeSwipe={activeSwipe}
              buttonAnimation={buttonAnimation}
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
              <p className="text-gray-500 mb-4">
                You've seen everyone! Reset to start over.
              </p>
            </div>
          </motion.div>
        )}
      </div>

      {/* Action Buttons Container */}
      <div className="flex gap-6 items-center relative">
        
        {/* Rewind Button */}
        <motion.button
          onClick={handleRewind}
          disabled={swipedCards.length === 0}
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.05 }}
          className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-400 to-gray-600 shadow-lg flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed relative z-10"
        >
          <motion.svg 
            className="w-8 h-8 text-white" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
            animate={{ x: buttonAnimation.type === "nope" || buttonAnimation.type === "like" ? [-2, 2, -2, 2, 0] : 0 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0019 16V8a1 1 0 00-1.6-.8l-5.333 4zM4.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0011 16V8a1 1 0 00-1.6-.8l-5.334 4z" />
          </motion.svg>
        </motion.button>

        {/* Nope Button - Clean left swipe */}
        <motion.button
          onClick={handleNope}
          disabled={cards.length === 0}
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.1 }}
          className="w-20 h-20 rounded-full bg-gradient-to-br from-red-400 to-red-600 shadow-lg flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed relative z-10"
          animate={{
            x: buttonAnimation.type === "nope" ? [-20, 20, -15, 15, -10, 10, 0] : 0,
            scale: buttonAnimation.type === "nope" ? [1, 1.1, 1, 1.05, 1] : 1,
          }}
          transition={{ 
            duration: 0.6,
            ease: "easeInOut"
          }}
        >
          <motion.span 
            className="text-white text-3xl font-bold"
            animate={{
              scale: buttonAnimation.type === "nope" ? [1, 1.3, 1, 1.2, 1] : 1,
            }}
            transition={{ duration: 0.6 }}
          >
            ✕
          </motion.span>
          
          {/* Swipe Out Effect */}
          <AnimatePresence>
            {buttonAnimation.type === "nope" && (
              <motion.div
                initial={{ scale: 0, opacity: 0, x: -50 }}
                animate={{ scale: 1, opacity: 1, x: 0 }}
                exit={{ scale: 0, opacity: 0, x: -100 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 rounded-full bg-red-500 flex items-center justify-center"
              >
                <span className="text-white text-2xl font-bold">✕</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Like Button - Clean right swipe */}
        <motion.button
          onClick={handleLike}
          disabled={cards.length === 0}
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.1 }}
          className="w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-green-600 shadow-lg flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed relative z-10"
          animate={{
            x: buttonAnimation.type === "like" ? [20, -20, 15, -15, 10, -10, 0] : 0,
            scale: buttonAnimation.type === "like" ? [1, 1.1, 1, 1.05, 1] : 1,
          }}
          transition={{ 
            duration: 0.6,
            ease: "easeInOut"
          }}
        >
          <motion.span 
            className="text-white text-3xl font-bold"
            animate={{
              scale: buttonAnimation.type === "like" ? [1, 1.3, 1, 1.2, 1] : 1,
            }}
            transition={{ duration: 0.6 }}
          >
            ♥
          </motion.span>
          
          {/* Swipe Out Effect */}
          <AnimatePresence>
            {buttonAnimation.type === "like" && (
              <motion.div
                initial={{ scale: 0, opacity: 0, x: 50 }}
                animate={{ scale: 1, opacity: 1, x: 0 }}
                exit={{ scale: 0, opacity: 0, x: 100 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 rounded-full bg-green-500 flex items-center justify-center"
              >
                <span className="text-white text-2xl font-bold">♥</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Background Glow Effects */}
        <AnimatePresence>
          {buttonAnimation.type === "nope" && (
            <motion.div
              initial={{ scale: 0, opacity: 0, x: -100 }}
              animate={{ scale: 1, opacity: 1, x: 0 }}
              exit={{ scale: 0, opacity: 0, x: -200 }}
              transition={{ duration: 0.4 }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-red-200 rounded-full blur-xl opacity-60 z-0"
            />
          )}
          {buttonAnimation.type === "like" && (
            <motion.div
              initial={{ scale: 0, opacity: 0, x: 100 }}
              animate={{ scale: 1, opacity: 1, x: 0 }}
              exit={{ scale: 0, opacity: 0, x: 200 }}
              transition={{ duration: 0.4 }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-green-200 rounded-full blur-xl opacity-60 z-0"
            />
          )}
        </AnimatePresence>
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

      {/* Stats Display */}
      <div className="mt-4 text-sm text-gray-600">
        {cards.length} cards left • {swipedCards.length} swiped
      </div>
    </div>
  );
}