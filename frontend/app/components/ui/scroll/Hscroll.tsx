"use client";
import React, { useRef, useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface HorizontalScrollProps {
  children: React.ReactNode;
  snap?: boolean;
  showControls?: boolean;
  className?: string;
  itemClassName?: string;
  hideArrowsOnMobile?: boolean;
}

export default function HorizontalScroll({
  children,
  snap = true,
  showControls = true,
  className = "",
  itemClassName = "",
  hideArrowsOnMobile = true,
}: HorizontalScrollProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isScrolling, setIsScrolling] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const childrenArray = React.Children.toArray(children);

  // Check if mobile device
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const checkScrollPosition = useCallback(() => {
    if (!scrollContainerRef.current) return;

    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
    const maxScrollLeft = scrollWidth - clientWidth;

    setShowLeftArrow(scrollLeft > 10);
    setShowRightArrow(scrollLeft < maxScrollLeft - 10);

    // Calculate current index based on scroll position
    if (snap && scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const items = container.children;
      
      if (items.length > 0) {
        const containerCenter = container.scrollLeft + container.clientWidth / 2;
        let closestIndex = 0;
        let closestDistance = Infinity;

        for (let i = 0; i < items.length; i++) {
          const item = items[i] as HTMLElement;
          const itemCenter = item.offsetLeft + item.offsetWidth / 2;
          const distance = Math.abs(itemCenter - containerCenter);

          if (distance < closestDistance) {
            closestIndex = i;
            closestDistance = distance;
          }
        }

        setCurrentIndex(closestIndex);
      }
    }
  }, [snap]);

  const scrollToIndex = useCallback((index: number) => {
    if (!scrollContainerRef.current || isScrolling) return;

    const container = scrollContainerRef.current;
    const items = container.children;
    
    if (index < 0 || index >= items.length) return;

    setIsScrolling(true);
    const targetItem = items[index] as HTMLElement;
    const targetPosition = targetItem.offsetLeft - (container.clientWidth - targetItem.offsetWidth) / 2;

    container.scrollTo({
      left: targetPosition,
      behavior: 'smooth'
    });

    // Reset scrolling state after animation
    setTimeout(() => {
      setIsScrolling(false);
    }, 500);
  }, [isScrolling]);

  const scrollNext = useCallback(() => {
    if (currentIndex < childrenArray.length - 1) {
      scrollToIndex(currentIndex + 1);
    }
  }, [currentIndex, childrenArray.length, scrollToIndex]);

  const scrollPrev = useCallback(() => {
    if (currentIndex > 0) {
      scrollToIndex(currentIndex - 1);
    }
  }, [currentIndex, scrollToIndex]);

  // Handle scroll events with debouncing
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    let scrollTimer: NodeJS.Timeout;
    
    const handleScroll = () => {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        checkScrollPosition();
      }, 50);
    };

    container.addEventListener('scroll', handleScroll);
    return () => {
      container.removeEventListener('scroll', handleScroll);
      clearTimeout(scrollTimer);
    };
  }, [checkScrollPosition]);

  // Initial check and resize handler
  useEffect(() => {
    checkScrollPosition();
    
    const handleResize = () => {
      checkScrollPosition();
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [checkScrollPosition]);

  // Don't show arrows on mobile if hideArrowsOnMobile is true
  const shouldShowArrows = showControls && (!isMobile || !hideArrowsOnMobile);

  return (
    <div className={`relative ${className}`}>
      {/* Left Arrow - Positioned to not block content */}
      <AnimatePresence>
        {shouldShowArrows && showLeftArrow && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, x: -10 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.8, x: -10 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={scrollPrev}
            className="absolute left-2 top-1/2 -translate-y-1/2 z-20 bg-white/80 backdrop-blur-md border border-gray-200 rounded-full p-2 shadow-lg hover:shadow-xl transition-all duration-200 md:p-3 md:left-4"
            style={{ 
              // Position outside the card content area
              marginTop: '-1.5rem' 
            }}
          >
            <ChevronLeft className="w-4 h-4 text-gray-700 md:w-5 md:h-5" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Scroll Container - Using Native Scroll */}
      <div
        ref={scrollContainerRef}
        className={`
          flex overflow-x-auto scrollbar-hide
          ${snap ? 'snap-x snap-mandatory' : ''}
          transition-colors duration-200
          select-none
          w-full
          px-2 md:px-4 // Add padding so cards don't touch edges
        `}
        style={{ 
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        {/* Invisible scrollbar fallback */}
        <style jsx>{`
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
        `}</style>

        {/* Cards Container */}
        <div className="flex gap-4 py-4 md:gap-6 md:py-4 min-w-min">
          {childrenArray.map((child, index) => (
            <div
              key={index}
              className={`
                flex-shrink-0
                ${snap ? 'snap-center' : ''}
                ${itemClassName}
                transition-transform duration-300
                ${currentIndex === index ? 'scale-100' : 'scale-95 opacity-80'}
              `}
              style={{ 
                scrollSnapAlign: snap ? 'center' : 'none'
              }}
            >
              {child}
            </div>
          ))}
        </div>
      </div>

      {/* Right Arrow - Positioned to not block content */}
      <AnimatePresence>
        {shouldShowArrows && showRightArrow && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, x: 10 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.8, x: 10 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={scrollNext}
            className="absolute right-2 top-1/2 -translate-y-1/2 z-20 bg-white/80 backdrop-blur-md border border-gray-200 rounded-full p-2 shadow-lg hover:shadow-xl transition-all duration-200 md:p-3 md:right-4"
            style={{ 
              // Position outside the card content area
              marginTop: '-1.5rem' 
            }}
          >
            <ChevronRight className="w-4 h-4 text-gray-700 md:w-5 md:h-5" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Scroll Indicators - Hidden on mobile if arrows are hidden */}
      <div className={`absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-2 z-10 ${
        isMobile && hideArrowsOnMobile ? 'opacity-60' : ''
      }`}>
        {childrenArray.map((_, index) => (
          <button
            key={index}
            onClick={() => scrollToIndex(index)}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              currentIndex === index 
                ? 'bg-purple-500 w-6' 
                : 'bg-gray-300 hover:bg-gray-400'
            } ${isMobile ? 'touch-manipulation' : ''}`}
          />
        ))}
      </div>
    </div>
  );
}