"use client";

import { motion, Variants } from "framer-motion";
import { useRouter } from "next/navigation";

export default function AccountActions() {
  const router = useRouter();

  const actionButtons = [
    {
      label: "Purchase Coins",
      icon: "🪙",
      description: "Buy coins for premium features",
      action: () => router.push("/purchase/coins"),
      color: "from-yellow-500 to-amber-500",
      arrow: true
    },
    {
      label: "Membership",
      icon: "👑",
      description: "Upgrade your membership",
      action: () => router.push("/purchase/membership"),
      color: "from-purple-500 to-pink-500",
      arrow: true
    },
    {
      label: "Gift Shop",
      icon: "🎁",
      description: "Send gifts to matches",
      action: () => router.push("/purchase/gifts"),
      color: "from-green-500 to-emerald-500",
      arrow: true
    },
    {
      label: "Purchase History",
      icon: "📋",
      description: "View your purchase history",
      action: () => router.push("/purchase/history"),
      color: "from-blue-500 to-cyan-500",
      arrow: true
    },
    {
      label: "Profile Questions",
      icon: "❓",
      description: "Complete your profile questions",
      action: () => router.push("/public/profile/questions"),
      color: "from-blue-600 to-indigo-500",
      arrow: true
    },
    {
      label: "Preferences",
      icon: "⚙️",
      description: "Customize your app preferences",
      action: () => router.push("/preferences"),
      color: "from-slate-500 to-slate-700",
      arrow: true
    },
    {
      label: "Change Password",
      icon: "🔒",
      description: "Update your password",
      action: () => router.push("/change-password"),
      color: "from-amber-500 to-orange-500",
      arrow: true
    },
    {
      label: "Logout",
      icon: "🚪",
      description: "Sign out of your account",
      action: () => {
        console.log("Logging out...");
        router.push("/logout");
      },
      color: "from-red-500 to-pink-500",
      arrow: false
    }
  ];

  const actionVariants: Variants = {
    hidden: { x: -20, opacity: 0 },
    visible: {
      x: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 25,
      },
    },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="bg-white/80 backdrop-blur-xl rounded-3xl p-2 shadow-2xl shadow-blue-500/5 border border-white/60"
    >
      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
        <span>⚡</span>
        Account Actions
      </h3>
      
      <div className="space-y-3">
        {actionButtons.map((button, index) => (
          <motion.button
            key={button.label}
            variants={actionVariants}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.5 + index * 0.1 }}
            whileHover={{ 
              x: 4,
              transition: { type: "spring", stiffness: 400, damping: 25 }
            }}
            whileTap={{ scale: 0.98 }}
            onClick={button.action}
            className={`w-full group relative overflow-hidden`}
          >
            <div className={`absolute inset-0 bg-gradient-to-r ${button.color} rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-300 blur-sm`} />
            
            <div className="relative bg-white/90 backdrop-blur-md rounded-xl p-4 shadow-lg shadow-black/5 border border-slate-200/60 group-hover:border-transparent group-hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${button.color} flex items-center justify-center text-lg text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    {button.icon}
                  </div>
                  
                  <div className="flex flex-col items-start min-w-0 flex-1">
                    <span className="font-semibold text-slate-800 text-left group-hover:text-white transition-colors duration-300">
                      {button.label}
                    </span>
                    <span className="text-xs text-slate-500 group-hover:text-white/80 transition-colors duration-300 mt-0.5">
                      {button.description}
                    </span>
                  </div>
                </div>

                {button.arrow && (
                  <motion.div
                    initial={{ x: 0 }}
                    whileHover={{ x: 4 }}
                    className="text-slate-400 group-hover:text-white transition-colors duration-300"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}