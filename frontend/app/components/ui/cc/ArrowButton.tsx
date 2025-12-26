"use client";

import React from "react";
import { motion, HTMLMotionProps } from "framer-motion";
import { ChevronRight } from "lucide-react";

type ArrowButtonProps = HTMLMotionProps<"button"> & {
	left?: React.ReactNode; // optional left icon or avatar
	label: React.ReactNode; // text label
};

/**
 * ArrowButton
 * - Full width, flat "label" look
 * - Left slot for icon/avatar, label left-aligned, chevron right-aligned
 * - Bouncy press/tap using framer-motion
 * - No center icon; arrow at far right
 */
export default function ArrowButton({ left, label, className, ...props }: ArrowButtonProps) {
	return (
		<motion.button
			whileTap={{ scale: 0.985 }}
			transition={{ type: "spring", stiffness: 400, damping: 28 }}
			{...props}
			className={
				"w-full flex items-center gap-3 px-4 py-3 bg-transparent text-left hover:bg-slate-50 active:bg-slate-100 rounded-md focus:outline-none focus:ring-0 " +
				(className || "")
			}
		>
			<div className="flex items-center gap-3">
				{left && <div className="flex items-center justify-center">{left}</div>}
			</div>

			<div className="flex-1">
				<span className="text-sm text-slate-800">{label}</span>
			</div>

			<div className="flex items-center justify-end">
				<ChevronRight className="w-5 h-5 text-slate-400" />
			</div>
		</motion.button>
	);
}
