"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

export default function QuickPurchase() {
  const router = useRouter();

  const quickPurchaseOptions = [
    {
      id: "coins-100",
      name: "100 Coins",
      price: "$4.99",
      icon: "🪙",
      color: "from-yellow-400 to-amber-500",
      badge: "Most Popular",
      route: "/purchase/coins"
    },
    {
      id: "premium-monthly",
      name: "Premium",
      price: "$9.99/month",
      icon: "👑",
      color: "from-purple-500 to-pink-500",
      badge: "Best Value",
      route: "/purchase/membership"
    },
    {
      id: "gift-shop",
      name: "Gift Shop",
      price: "From $0.99",
      icon: "🎁",
      color: "from-green-500 to-emerald-500",
      badge: "New",
      route: "/purchase/gifts"
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="bg-white/80 backdrop-blur-xl rounded-3xl p-2 shadow-2xl shadow-blue-500/5 border border-white/60"
    >
      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
        <span>⚡</span>
        Quick Purchase
      </h3>
      
      <div className="grid grid-cols-1 gap-3">
        {quickPurchaseOptions.map((item) => (
          <motion.button
            key={item.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => router.push(item.route)}
            className={`bg-gradient-to-br ${item.color} rounded-2xl p-4 text-white shadow-lg hover:shadow-xl transition-all duration-300 group text-left`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="text-2xl">{item.icon}</div>
                <div>
                  <div className="font-bold text-sm">{item.name}</div>
                  <div className="text-xs opacity-90">{item.price}</div>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="text-xs bg-white/20 rounded-full px-2 py-1 group-hover:bg-white/30 transition-colors">
                  {item.badge}
                </span>
                <svg className="w-4 h-4 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}