"use client";

import { useState } from "react";
import PublicLayout from "@/app/(protected)/public/res/publicLayout";

import { ProfilePage, ExplorePage, MatchingPage, DeenPage, MessagingPage } from "@/app/(protected)/public/pages";
import { motion, AnimatePresence } from "framer-motion";

export default function AdminMain() {
  const [activePage, setActivePage] = useState("");

  const renderPage = () => {
    switch (activePage) {
      case "profile":
        return <ProfilePage />;
      case "explorer":
          return <ExplorePage />;
      case "matching":
        return <MatchingPage />;
      case "messaging":
        return <MessagingPage />;
      case "deen":
        return <DeenPage />;
      default:
        return <MatchingPage />;
    }
  };

  return (
<main className="relative container md:w-4/6 min-h-screen md:mx-auto">
  <PublicLayout activePage={activePage} setActivePage={setActivePage}>
    <div className="min-h-[screen]">
      <AnimatePresence mode="wait">
        <motion.div
          key={activePage}
          className="w-full h-full"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25, ease: "easeInOut" }}
        >
          {renderPage()}
        </motion.div>
      </AnimatePresence>
    </div>
  </PublicLayout>
</main>

  );
}
