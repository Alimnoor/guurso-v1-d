"use client";

import { useState, useRef, useLayoutEffect, useEffect } from "react";
import { motion, Variants } from "framer-motion";

interface ProfileFieldsProps {
  basic: any;
  onFieldEdit: (fieldKey: string) => void;
}

export default function ProfileFields({ basic, onFieldEdit }: ProfileFieldsProps) {
  const [clampLines, setClampLines] = useState<number>(3);
  const bioSpanRef = useRef<HTMLSpanElement | null>(null);
  const [bioFontSize, setBioFontSize] = useState<number>(16);
  const [bioTruncated, setBioTruncated] = useState<boolean>(false);
  const [bioExpanded, setBioExpanded] = useState<boolean>(false);

  const fields = [
    { label: "First Name", key: "first_name", icon: "👤", editable: true },
    { label: "Last Name", key: "last_name", icon: "📝", editable: true },
    { label: "Gender", key: "sex", icon: "⚧️", editable: false }, // Read-only
    { label: "Birthday", key: "dob", icon: "🎂", editable: true },
    { label: "Bio", key: "bio", icon: "📖", editable: true },
    { label: "Location", key: "location", icon: "📍", editable: true },
  ];

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 24,
      },
    },
  };

  // Function to format gender display
  const formatGender = (genderValue: string | null | undefined): string => {
    if (!genderValue) return "Not set";
    
    const gender = genderValue.toLowerCase();
    if (gender === 'm' || gender === 'male') return "Male";
    if (gender === 'f' || gender === 'female') return "Female";
    
    return genderValue; // Return original if not recognized
  };

  // Function to get gender icon based on value
  const getGenderIcon = (genderValue: string | null | undefined): string => {
    if (!genderValue) return "⚧️";
    
    const gender = genderValue.toLowerCase();
    if (gender === 'm' || gender === 'male') return "👨";
    if (gender === 'f' || gender === 'female') return "👩";
    
    return "⚧️";
  };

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
    if (!el || !(basic as any)?.bio) {
      setBioTruncated(false);
      return;
    }

    const bioText = (basic as any).bio;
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
      (el.style as any).WebkitLineClamp = bioExpanded ? 'unset' : String(clampLines);
      el.style.overflow = "hidden";
      el.style.textOverflow = "ellipsis";
      el.style.whiteSpace = "normal";
      el.style.wordBreak = "break-word";
      el.style.lineHeight = "1.4";
    };

    const isOverflowing = () => {
      if (bioExpanded) return false;
      return el.scrollHeight > el.clientHeight + 2;
    };

    if (bioExpanded) {
      applyClampStyles(optimalSize);
      setBioFontSize(optimalSize);
      setBioTruncated(false);
    } else {
      applyClampStyles(size);
      
      while (isOverflowing() && size > minSize) {
        size -= 0.5;
        applyClampStyles(size);
      }
      
      setBioFontSize(size);
      setBioTruncated(isOverflowing());
    }

    const onResize = () => {
      if (bioExpanded) return;
      
      applyClampStyles(optimalSize);
      size = optimalSize;
      while (isOverflowing() && size > minSize) {
        size -= 0.5;
        applyClampStyles(size);
      }
      setBioFontSize(size);
      setBioTruncated(isOverflowing());
    };

    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [clampLines, (basic as any)?.bio, bioExpanded]);

  const handleFieldClick = (fieldKey: string, editable: boolean) => {
    if (editable) {
      onFieldEdit(fieldKey);
    }
    // If not editable, do nothing when clicked
  };

  const renderBioContent = () => {
    const bioText = (basic as any).bio;
    
    if (!bioText) {
      return <span className="text-slate-400 text-sm">Not set</span>;
    }

    return (
      <div className="flex flex-col items-end w-full">
        <span
          ref={bioSpanRef}
          style={{
            fontSize: `${bioFontSize}px`,
            display: "-webkit-box",
            WebkitBoxOrient: "vertical",
            WebkitLineClamp: bioExpanded ? 'unset' : clampLines,
            overflow: bioExpanded ? 'visible' : 'hidden',
            textOverflow: bioExpanded ? 'unset' : 'ellipsis',
            whiteSpace: "normal",
            wordBreak: "break-word",
            lineHeight: 1.4,
          }}
          className="text-slate-600 leading-relaxed text-right w-full"
        >
          {bioText}
        </span>

        {bioTruncated && !bioExpanded && (
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => {
              e.stopPropagation();
              setBioExpanded(true);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                setBioExpanded(true);
              }
            }}
            role="button"
            tabIndex={0}
            className="inline-block text-xs text-blue-500 font-medium mt-2 hover:text-blue-600 transition-colors duration-200 px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100"
          >
            Read more
          </motion.span>
        )}
        {bioExpanded && (
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => {
              e.stopPropagation();
              setBioExpanded(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                setBioExpanded(false);
              }
            }}
            role="button"
            tabIndex={0}
            className="inline-block text-xs text-slate-500 font-medium mt-2 hover:text-slate-600 transition-colors duration-200 px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200"
          >
            Show less
          </motion.span>
        )}
      </div>
    );
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-3"
    >
      <h3 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2">
        <span>👤</span>
        Profile Details
      </h3>

      {fields.map((item) => (
        <motion.button
          key={item.key}
          variants={itemVariants}
          whileHover={item.editable ? { 
            y: -2,
            scale: 1.02,
            transition: { type: "spring", stiffness: 400, damping: 25 }
          } : {}}
          whileTap={item.editable ? { scale: 0.98 } : {}}
          onClick={() => handleFieldClick(item.key, item.editable)}
          className={`w-full group relative ${!item.editable ? 'cursor-default' : ''}`}
          disabled={!item.editable}
        >
          <div className={`absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-2xl opacity-0 ${item.editable ? 'group-hover:opacity-100' : ''} transition-all duration-300 blur-sm`} />
          
          <div className={`relative bg-white/90 backdrop-blur-md rounded-xl p-4 shadow-lg shadow-black/5 border border-slate-200/60 transition-all duration-300 ${
            item.editable 
              ? 'group-hover:border-slate-300/80 group-hover:shadow-xl group-hover:shadow-blue-500/10 cursor-pointer' 
              : 'opacity-80 cursor-default'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-lg transition-transform duration-300 ${
                  item.editable ? 'group-hover:scale-110' : ''
                }`}>
                  {item.key === "sex" ? getGenderIcon((basic as any)[item.key]) : item.icon}
                </div>
                
                <div className="flex flex-col items-start min-w-0 flex-1">
                  <span className="font-semibold text-slate-700 text-left flex items-center gap-2">
                    {item.label}
                    {!item.editable && (
                      <span className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded-md">
                        Read-only
                      </span>
                    )}
                  </span>
                  <span className={`text-xs mt-0.5 ${
                    item.editable ? 'text-slate-400' : 'text-slate-300'
                  }`}>
                    {item.editable ? 'Tap to edit' : 'Contact admin to change'}
                  </span>
                </div>
              </div>

              <div className="text-right min-w-0 max-w-[50%] ml-3">
                {item.key === "bio" ? (
                  renderBioContent()
                ) : (
                  <span className={`text-sm font-medium ${(basic as any)[item.key] ? 'text-slate-700' : 'text-slate-400'} ${
                    !item.editable ? 'italic' : ''
                  }`}>
                    {item.key === "sex" 
                      ? formatGender((basic as any)[item.key])
                      : ((basic as any)[item.key] ?? "Not set")
                    }
                    {!item.editable && (basic as any)[item.key] && (
                      <span className="text-xs text-slate-400 ml-1">🔒</span>
                    )}
                  </span>
                )}
              </div>
            </div>
          </div>
        </motion.button>
      ))}
    </motion.div>
  );
}