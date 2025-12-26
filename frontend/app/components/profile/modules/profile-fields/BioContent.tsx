"use client";

import { useState, useRef, useLayoutEffect, useEffect } from "react";
import { motion } from "framer-motion";

interface BioContentProps {
  bioText: string;
  expanded: boolean;
  onExpand: (expanded: boolean) => void;
}

export default function BioContent({ bioText, expanded, onExpand }: BioContentProps) {
  const [clampLines, setClampLines] = useState<number>(3);
  const [fontSize, setFontSize] = useState<number>(16);
  const [isTruncated, setIsTruncated] = useState<boolean>(false);
  const bioSpanRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const updateClamp = () => {
      const w = window.innerWidth;
      if (w < 640) setClampLines(2);
      else if (w < 1024) setClampLines(3);
      else setClampLines(3);
    };

    updateClamp();
    window.addEventListener("resize", updateClamp);
    return () => window.removeEventListener("resize", updateClamp);
  }, []);

  useLayoutEffect(() => {
    const el = bioSpanRef.current;
    if (!el || !bioText) {
      setIsTruncated(false);
      return;
    }

    const charCount = bioText.length;
    
    const getOptimalFontSize = () => {
      if (charCount <= 80) return 16;
      if (charCount <= 120) return 15;
      if (charCount <= 150) return 14;
      return 13;
    };

    const optimalSize = getOptimalFontSize();
    const minSize = 12;
    let size = optimalSize;

    const applyClampStyles = (fontSize: number) => {
      el.style.fontSize = `${fontSize}px`;
      el.style.display = "-webkit-box";
      (el.style as any).WebkitBoxOrient = "vertical";
      (el.style as any).WebkitLineClamp = expanded ? 'unset' : String(clampLines);
      el.style.overflow = "hidden";
      el.style.textOverflow = "ellipsis";
      el.style.whiteSpace = "normal";
      el.style.wordBreak = "break-word";
      el.style.lineHeight = "1.4";
    };

    const isOverflowing = () => {
      if (expanded) return false;
      return el.scrollHeight > el.clientHeight + 2;
    };

    if (expanded) {
      applyClampStyles(optimalSize);
      setFontSize(optimalSize);
      setIsTruncated(false);
    } else {
      applyClampStyles(size);
      
      while (isOverflowing() && size > minSize) {
        size -= 0.5;
        applyClampStyles(size);
      }
      
      setFontSize(size);
      setIsTruncated(isOverflowing());
    }

    const onResize = () => {
      if (expanded) return;
      
      applyClampStyles(optimalSize);
      size = optimalSize;
      while (isOverflowing() && size > minSize) {
        size -= 0.5;
        applyClampStyles(size);
      }
      setFontSize(size);
      setIsTruncated(isOverflowing());
    };

    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [clampLines, bioText, expanded]);

  if (!bioText) {
    return <span className="text-slate-400 text-sm">Not set</span>;
  }

  return (
    <div className="flex flex-col items-end w-full">
      <span
        ref={bioSpanRef}
        style={{
          fontSize: `${fontSize}px`,
          display: "-webkit-box",
          WebkitBoxOrient: "vertical",
          WebkitLineClamp: expanded ? 'unset' : clampLines,
          overflow: expanded ? 'visible' : 'hidden',
          textOverflow: expanded ? 'unset' : 'ellipsis',
          whiteSpace: "normal",
          wordBreak: "break-word",
          lineHeight: 1.4,
        }}
        className="text-slate-600 leading-relaxed text-right w-full"
      >
        {bioText}
      </span>

      {isTruncated && !expanded && (
        <ExpandButton
          label="Read more"
          onClick={() => onExpand(true)}
          color="blue"
        />
      )}
      {expanded && (
        <ExpandButton
          label="Show less"
          onClick={() => onExpand(false)}
          color="slate"
        />
      )}
    </div>
  );
}

interface ExpandButtonProps {
  label: string;
  onClick: () => void;
  color: "blue" | "slate";
}

function ExpandButton({ label, onClick, color }: ExpandButtonProps) {
  const colors = {
    blue: "text-blue-500 hover:text-blue-600 bg-blue-50 hover:bg-blue-100",
    slate: "text-slate-500 hover:text-slate-600 bg-slate-100 hover:bg-slate-200"
  };

  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          onClick();
        }
      }}
      role="button"
      tabIndex={0}
      className={`inline-block text-xs font-medium mt-2 transition-colors duration-200 px-2 py-1 rounded-lg ${colors[color]}`}
    >
      {label}
    </motion.span>
  );
}