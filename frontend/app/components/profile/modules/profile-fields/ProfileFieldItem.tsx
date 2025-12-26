"use client";

import { motion, Variants } from "framer-motion";
import BioContent from "@/app/components/profile/modules/profile-fields/BioContent";
import { formatGender, getGenderIcon } from "@/app/components/profile/modules/profile-fields/fieldUtils";

interface ProfileFieldItemProps {
  field: {
    label: string;
    key: string;
    icon: string;
    editable: boolean;
  };
  basic: any;
  bioExpanded: boolean;
  onFieldEdit: (fieldKey: string) => void;
  onBioExpand: (expanded: boolean) => void;
}

export default function ProfileFieldItem({
  field,
  basic,
  bioExpanded,
  onFieldEdit,
  onBioExpand,
}: ProfileFieldItemProps) {
  const handleFieldClick = () => {
    if (field.editable) {
      onFieldEdit(field.key);
    }
  };

  const getDisplayValue = () => {
    if (field.key === "sex") {
      return formatGender(basic[field.key]);
    }
    return basic[field.key] ?? "Not set";
  };

  const getDisplayIcon = () => {
    if (field.key === "sex") {
      return getGenderIcon(basic[field.key]);
    }
    return field.icon;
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

  return (
    <motion.button
      variants={itemVariants}
        whileHover={field.editable ? {
          y: -2,
          scale: 1.02,
          transition: { type: "spring", stiffness: 400, damping: 25 }
        } : undefined}
        whileTap={field.editable ? { scale: 0.98 } : undefined}
      onClick={handleFieldClick}
      className={`w-full group relative ${!field.editable ? 'cursor-default' : ''}`}
      disabled={!field.editable}
    >
      <div className={`absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-2xl opacity-0 ${field.editable ? 'group-hover:opacity-100' : ''} transition-all duration-300 blur-sm`} />
      
      <div className={`relative bg-white/90 backdrop-blur-md rounded-xl p-4 shadow-lg shadow-black/5 border border-slate-200/60 transition-all duration-300 ${
        field.editable 
          ? 'group-hover:border-slate-300/80 group-hover:shadow-xl group-hover:shadow-blue-500/10 cursor-pointer' 
          : 'opacity-80 cursor-default'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-lg transition-transform duration-300 ${
              field.editable ? 'group-hover:scale-110' : ''
            }`}>
              {getDisplayIcon()}
            </div>
            
            <div className="flex flex-col items-start min-w-0 flex-1">
              <span className="font-semibold text-slate-700 text-left flex items-center gap-2">
                {field.label}
                {!field.editable && (
                  <span className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded-md">
                    Read-only
                  </span>
                )}
              </span>
              <span className={`text-xs mt-0.5 ${
                field.editable ? 'text-slate-400' : 'text-slate-300'
              }`}>
                {field.editable ? 'Tap to edit' : 'Contact admin to change'}
              </span>
            </div>
          </div>

          <div className="text-right min-w-0 max-w-[50%] ml-3">
            {field.key === "bio" ? (
              <BioContent
                bioText={basic?.bio}
                expanded={bioExpanded}
                onExpand={onBioExpand}
              />
            ) : (
              <span className={`text-sm font-medium ${basic[field.key] ? 'text-slate-700' : 'text-slate-400'} ${
                !field.editable ? 'italic' : ''
              }`}>
                {getDisplayValue()}
                {!field.editable && basic[field.key] && (
                  <span className="text-xs text-slate-400 ml-1">🔒</span>
                )}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.button>
  );
}