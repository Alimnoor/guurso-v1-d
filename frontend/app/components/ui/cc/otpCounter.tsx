import React, { useEffect, useState } from "react";

interface OTPCountdownProps {
	/**
	 * Time to live in seconds (e.g. 300, 120, 45)
	 */
	ttl: number;
	/**
	 * Optional callback when countdown reaches zero
	 */
	onComplete?: () => void;
	/**
	 * Optional className for styling
	 */
	className?: string;
}

const formatTime = (seconds: number) => {
	const m = Math.floor(seconds / 60);
	const s = seconds % 60;
	if (m > 0) return `${m}:${s.toString().padStart(2, "0")}`;
	return `0:${s.toString().padStart(2, "0")}`;
};

const OTPCounter: React.FC<OTPCountdownProps> = ({ ttl, onComplete, className }) => {
	const [remaining, setRemaining] = useState(ttl);

	useEffect(() => {
		setRemaining(ttl);
	}, [ttl]);

	useEffect(() => {
		if (remaining <= 0) {
			onComplete?.();
			return;
		}
		const timer = setInterval(() => {
			setRemaining((prev) => (prev > 0 ? prev - 1 : 0));
		}, 1000);
		return () => clearInterval(timer);
	}, [remaining, onComplete]);

	return (
		<span className={className} aria-live="polite">
			{formatTime(remaining)}
		</span>
	);
};

export default OTPCounter;
