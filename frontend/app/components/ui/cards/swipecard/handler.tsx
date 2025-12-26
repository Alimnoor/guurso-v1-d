  import { useState } from "react";
  import { profiles, Profile } from "../../../../data/Stackcarddata";
  interface SwipedCard {
    profile: Profile;
    direction: "left" | "right";
  }
  // State management
  const [cards, setCards] = useState(profiles); // Current stack of cards
  const [swipedCards, setSwipedCards] = useState<SwipedCard[]>([]); // History for rewind
  const [activeSwipe, setActiveSwipe] = useState<{id: number, direction: "left" | "right"} | null>(null); // Track active swipe animation
  const [buttonAnimation, setButtonAnimation] = useState<{type: "nope" | "like" | null}>({ type: null }); // Button animation state

export const handleSwipe = (direction: "left" | "right", id: number) => {
    const swipedProfile = cards.find(c => c.id === id);
    if (swipedProfile) {
      setSwipedCards(prev => [...prev, { profile: swipedProfile, direction }]);
    }
    setCards((prev) => prev.filter((c) => c.id !== id));
    setActiveSwipe(null);
    console.log(direction === "right" ? "Liked ❤️" : "Skipped ❌", id);
  };