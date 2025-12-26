"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import ProfileFieldItem from "./ProfileFieldItem";
import BioContent from "./BioContent";
import { fieldsConfig } from "./fieldsConfig";

interface ProfileFieldsProps {
  basic: any;
  onFieldEdit: (fieldKey: string) => void;
}

export default function ProfileFields({ basic, onFieldEdit }: ProfileFieldsProps) {
  const [bioExpanded, setBioExpanded] = useState<boolean>(false);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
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

      {fieldsConfig.map((field) => (
        <ProfileFieldItem
          key={field.key}
          field={field}
          basic={basic}
          bioExpanded={bioExpanded}
          onFieldEdit={onFieldEdit}
          onBioExpand={setBioExpanded}
        />
      ))}
    </motion.div>
  );
}