"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";

interface SubscriptionData {
  type: "free" | "weekly" | "monthly" | "yearly" | "premium" | "vip";
  coins: number;
  expiresAt?: string;
  isActive: boolean;
}

export default function ProfileStatus() {
  const [subscription, setSubscription] = useState<SubscriptionData>({
    type: "free",
    coins: 150,
    isActive: false
  });

  // Mock data - replace with actual API call
  useEffect(() => {
    // Simulate API call to get user subscription status
    const fetchSubscriptionData = async () => {
      // Replace with actual API call
      const mockData: SubscriptionData = {
        type: "free", // Change to "premium", "vip", etc. based on user
        coins: 150,
        expiresAt: "2024-12-31",
        isActive: false
      };
      setSubscription(mockData);
    };

    fetchSubscriptionData();
  }, []);

  const getStatusConfig = (type: SubscriptionData["type"]) => {
    const configs = {
      free: {
        title: "Free Member",
        icon: "👤",
        color: "from-slate-400 to-slate-600",
        badgeColor: "bg-slate-100 text-slate-700 border-slate-300",
        description: "Upgrade for more features"
      },
      weekly: {
        title: "Weekly Premium",
        icon: "⭐",
        color: "from-purple-400 to-pink-500",
        badgeColor: "bg-purple-100 text-purple-700 border-purple-300",
        description: "Expires in 7 days"
      },
      monthly: {
        title: "Monthly Premium",
        icon: "🔥",
        color: "from-purple-500 to-blue-500",
        badgeColor: "bg-blue-100 text-blue-700 border-blue-300",
        description: "Expires in 30 days"
      },
      yearly: {
        title: "Yearly Premium",
        icon: "👑",
        color: "from-amber-500 to-orange-500",
        badgeColor: "bg-amber-100 text-amber-700 border-amber-300",
        description: "Expires in 365 days"
      },
      premium: {
        title: "Premium Member",
        icon: "💎",
        color: "from-purple-500 to-pink-500",
        badgeColor: "bg-purple-100 text-purple-700 border-purple-300",
        description: "Premium benefits active"
      },
      vip: {
        title: "VIP Member",
        icon: "👑",
        color: "from-amber-500 to-orange-500",
        badgeColor: "bg-amber-100 text-amber-700 border-amber-300",
        description: "VIP benefits active"
      }
    };

    return configs[type] || configs.free;
  };

  const status = getStatusConfig(subscription.type);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="bg-white/80 backdrop-blur-xl rounded-3xl p-2 shadow-2xl shadow-blue-500/5 border border-white/60"
    >
      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
        <span>📊</span>
        Your Status
      </h3>

      <div className="grid grid-cols-2 gap-4">
        {/* Subscription Status */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          className={`bg-gradient-to-br ${status.color} rounded-2xl p-4 text-white shadow-lg`}
        >
          <div className="text-center">
            <div className="text-2xl mb-2">{status.icon}</div>
            <div className="font-bold text-sm mb-1">{status.title}</div>
            <div className="text-xs opacity-90">{status.description}</div>
          </div>
        </motion.div>

        {/* Coin Balance */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-gradient-to-br from-yellow-400 to-amber-500 rounded-2xl p-4 text-white shadow-lg"
        >
          <div className="text-center">
            <div className="text-2xl mb-2">🪙</div>
            <div className="font-bold text-sm mb-1">{subscription.coins} Coins</div>
            <div className="text-xs opacity-90">Available balance</div>
          </div>
        </motion.div>
      </div>

      {/* Upgrade Prompt for Free Users */}
      {subscription.type === "free" && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-4 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-lg">💫</span>
              <div>
                <div className="text-sm font-semibold text-blue-800">
                  Upgrade to Premium
                </div>
                <div className="text-xs text-blue-600">
                  Get unlimited likes and more features
                </div>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-3 py-1 bg-blue-500 text-white text-xs font-semibold rounded-lg hover:bg-blue-600 transition-colors"
            >
              Upgrade
            </motion.button>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}