"use client";
import React, { useRef, useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronUp, ChevronDown } from "lucide-react";

interface VerticalScrollContainerProps {
  children: React.ReactNode;
  snap?: boolean;
  showControls?: boolean;
  className?: string;
  maxHeight?: string;
  enableScroll?: boolean;
}

export default function VerticalScrollContainer({
  children,
  snap = false,
  showControls = true,
  className = "",
  maxHeight = "h-screen",
  enableScroll = true,
}: VerticalScrollContainerProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showTopArrow, setShowTopArrow] = useState(false);
  const [showBottomArrow, setShowBottomArrow] = useState(true);
  const [isScrolling, setIsScrolling] = useState(false);
  const scrollAnimationRef = useRef<number>(0);

  const checkScrollPosition = useCallback(() => {
    if (!scrollContainerRef.current) return;

    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const maxScrollTop = scrollHeight - clientHeight;

    setShowTopArrow(scrollTop > 10);
    setShowBottomArrow(scrollTop < maxScrollTop - 10);
  }, []);

  // Smooth scroll function with requestAnimationFrame
  const smoothScrollTo = useCallback((targetPosition: number, duration: number = 500) => {
    if (!scrollContainerRef.current) return;

    const startPosition = scrollContainerRef.current.scrollTop;
    const distance = targetPosition - startPosition;
    let startTime: number | null = null;

    const animateScroll = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);

      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = startPosition + (distance * easeOutQuart);
      }

      if (timeElapsed < duration) {
        scrollAnimationRef.current = requestAnimationFrame(animateScroll);
      } else {
        setIsScrolling(false);
      }
    };

    setIsScrolling(true);
    cancelAnimationFrame(scrollAnimationRef.current);
    scrollAnimationRef.current = requestAnimationFrame(animateScroll);
  }, []);

  const scrollTo = useCallback((direction: "up" | "down" | "top" | "bottom") => {
    if (!scrollContainerRef.current || isScrolling) return;

    const container = scrollContainerRef.current;
    const scrollAmount = container.clientHeight * 0.8;
    let targetPosition: number;

    switch (direction) {
      case "up":
        targetPosition = Math.max(0, container.scrollTop - scrollAmount);
        break;
      case "down":
        targetPosition = Math.min(
          container.scrollHeight - container.clientHeight,
          container.scrollTop + scrollAmount
        );
        break;
      case "top":
        targetPosition = 0;
        break;
      case "bottom":
        targetPosition = container.scrollHeight - container.clientHeight;
        break;
      default:
        targetPosition = container.scrollTop;
    }

    smoothScrollTo(targetPosition, 600);
  }, [isScrolling, smoothScrollTo]);

  // Handle scroll events with requestAnimationFrame for better performance
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          checkScrollPosition();
          ticking = false;
        });
        ticking = true;
      }
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      container.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(scrollAnimationRef.current);
    };
  }, [checkScrollPosition]);

  // Initial check
  useEffect(() => {
    checkScrollPosition();
  }, [checkScrollPosition]);

  // Cleanup animation frame on unmount
  useEffect(() => {
    return () => {
      cancelAnimationFrame(scrollAnimationRef.current);
    };
  }, []);

  if (!enableScroll) {
    return (
      <div className={className}>
        {children}
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      {/* Top Arrow */}
      <AnimatePresence>
        {showControls && showTopArrow && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -10 }}
            whileHover={{ scale: 1.1, backgroundColor: "rgba(255, 255, 255, 1)" }}
            whileTap={{ scale: 0.9 }}
            onClick={() => scrollTo('up')}
            className="absolute top-4 left-1/2 -translate-x-1/2 z-30 bg-white/90 backdrop-blur-md border border-gray-200 rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-200"
          >
            <ChevronUp className="w-5 h-5 text-gray-700" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Scroll Container - Using optimized native scroll */}
      <div
        ref={scrollContainerRef}
        className={`
          overflow-y-auto
          ${maxHeight}
          ${snap ? 'snap-y snap-mandatory' : ''}
          will-change-scroll
        `}
        style={{
          scrollBehavior: 'auto', // Let our custom smooth scroll handle it
          WebkitOverflowScrolling: 'touch', // Better iOS scrolling
          scrollbarWidth: 'none', // Firefox
          msOverflowStyle: 'none', // IE/Edge
        }}
      >
        {/* Custom scrollbar styling with performance optimizations */}
        <style jsx>{`
          .overflow-y-auto::-webkit-scrollbar {
            width: 8px;
          }
          .overflow-y-auto::-webkit-scrollbar-track {
            background: transparent;
            border-radius: 10px;
          }
          .overflow-y-auto::-webkit-scrollbar-thumb {
            background: rgba(156, 163, 175, 0.3);
            border-radius: 10px;
            border: 2px solid transparent;
            background-clip: padding-box;
          }
          .overflow-y-auto::-webkit-scrollbar-thumb:hover {
            background: rgba(156, 163, 175, 0.6);
            border: 2px solid transparent;
            background-clip: padding-box;
          }
          .will-change-scroll {
            will-change: scroll-position;
          }
        `}</style>

        {/* Content wrapper with performance optimizations */}
        <div className="transform-gpu">
          {children}
        </div>
      </div>

      {/* Bottom Arrow */}
      <AnimatePresence>
        {showControls && showBottomArrow && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 10 }}
            whileHover={{ scale: 1.1, backgroundColor: "rgba(255, 255, 255, 1)" }}
            whileTap={{ scale: 0.9 }}
            onClick={() => scrollTo('down')}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 bg-white/90 backdrop-blur-md border border-gray-200 rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-200"
          >
            <ChevronDown className="w-5 h-5 text-gray-700" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Scroll Progress Indicator */}
      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex flex-col gap-2 z-20">
        <motion.button
          whileHover={{ scale: 1.2, backgroundColor: "#6b7280" }}
          onClick={() => scrollTo('top')}
          className="w-2 h-2 bg-gray-400 rounded-full opacity-60 transition-all duration-200"
        />
        <motion.button
          whileHover={{ scale: 1.2, backgroundColor: "#6b7280" }}
          onClick={() => scrollTo('bottom')}
          className="w-2 h-2 bg-gray-400 rounded-full opacity-60 transition-all duration-200"
        />
      </div>
    </div>
  );
}