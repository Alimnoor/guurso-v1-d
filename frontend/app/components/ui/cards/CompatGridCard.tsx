"use client";
import React from "react";

interface CompactGridProps {
  children: React.ReactNode;
  className?: string;
  maxHeight?: string; // Optional max height for scrollable container
}

export default function CompactGrid({ 
  children, 
  className = "",
  maxHeight = "h-screen" // Default to full viewport height
}: CompactGridProps) {
  return (
    <div 
      className={`
        grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 
        gap-3 md:gap-4 lg:gap-6 
        overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100
        ${maxHeight}
        ${className}
      `}
      style={{ 
        scrollbarWidth: 'thin',
        msOverflowStyle: 'none'
      }}
    >
      {/* Custom scrollbar styling */}
      <style jsx>{`
        .scrollbar-thin::-webkit-scrollbar {
          width: 6px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          background: #f3f4f6;
          border-radius: 10px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: #d1d5db;
          border-radius: 10px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background: #9ca3af;
        }
      `}</style>
      
      {children}
    </div>
  );
}