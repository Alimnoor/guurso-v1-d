"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useProfileApiStore } from "@/app/lib/profile-store";
import { useRouter } from "next/navigation";

export default function BasicProfilePage() {
  const router = useRouter();
  const { basic, loadingBasic, fetchBasic, saveBasic } = useProfileApiStore();

  type FormState = {
    first_name: string;
    last_name: string;
    sex: string;
    dob: string;
    country: number | null;
    city: number | null;
    location: string;
    bio: string;
  };

  const [form, setForm] = useState<FormState>({
    first_name: "",
    last_name: "",
    sex: "",
    dob: "",
    country: null,
    city: null,
    location: "",
    bio: "",
  });

  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [characterCount, setCharacterCount] = useState(0);
  const BIO_MAX = 150;

  const bioRef = useRef<HTMLTextAreaElement | null>(null);

  const adjustBioHeight = () => {
    const el = bioRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  };

  // Load existing data
  useEffect(() => {
    fetchBasic();
  }, []);

  // When store loads basic profile, fill form
  useEffect(() => {
    if (basic) {
      const newForm = {
        first_name: basic.first_name || "",
        last_name: basic.last_name || "",
        sex: basic.sex || "",
        dob: basic.dob || "",
        country: (basic.country ?? null) as number | null,
        city: (basic.city ?? null) as number | null,
        location: basic.location || "",
        bio: basic.bio || "",
      };
      setForm(newForm);
      setCharacterCount(newForm.bio.length);
    }
  }, [basic]);

  // Adjust textarea height when bio changes
  useEffect(() => {
    adjustBioHeight();
  }, [form.bio]);

  const handleBioChange = (value: string) => {
    if (value.length > BIO_MAX) {
      setForm({ ...form, bio: value.slice(0, BIO_MAX) });
      setCharacterCount(BIO_MAX);
    } else {
      setForm({ ...form, bio: value });
      setCharacterCount(value.length);
    }
  };

  const handleSubmit = async () => {
    await saveBasic(form);
    router.push("/profile-setup/questions");
  };

  const inputVariants = {
    focused: {
      scale: 1.02,
      y: -2,
      transition: { type: "spring", stiffness: 400, damping: 25 }
    },
    unfocused: {
      scale: 1,
      y: 0,
      transition: { duration: 0.2 }
    }
  };

  const fieldIcons = {
    first_name: "👤",
    last_name: "📝",
    sex: "⚧️",
    dob: "🎂",
    bio: "📖",
    location: "📍"
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-md mx-auto"
      >
        {/* Header */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-8"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-2xl font-bold text-white shadow-lg mx-auto mb-4">
            {form.first_name ? form.first_name.charAt(0).toUpperCase() : "👤"}
          </div>
          <h1 className="text-3xl font-bold text-slate-800 mb-2">
            {basic ? "Update Profile" : "Create Profile"}
          </h1>
          <p className="text-slate-600">
            {basic ? "Update your information" : "Let's get to know you better"}
          </p>
        </motion.div>

        {/* Form */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, staggerChildren: 0.1 }}
          className="space-y-4"
        >
          {/* First Name & Last Name Row */}
          <div className="grid grid-cols-2 gap-4">
            <motion.div
              variants={inputVariants}
              animate={focusedField === "first_name" ? "focused" : "unfocused"}
            >
              <label className="block text-sm font-medium text-slate-700 mb-2">
                <span className="mr-2">{fieldIcons.first_name}</span>
                First Name
              </label>
              <input
                className="w-full bg-white/80 backdrop-blur-sm rounded-xl px-4 py-3 border border-slate-200/60 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300 shadow-sm hover:shadow-md"
                placeholder="John"
                value={form.first_name}
                onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                onFocus={() => setFocusedField("first_name")}
                onBlur={() => setFocusedField(null)}
              />
            </motion.div>

            <motion.div
              variants={inputVariants}
              animate={focusedField === "last_name" ? "focused" : "unfocused"}
            >
              <label className="block text-sm font-medium text-slate-700 mb-2">
                <span className="mr-2">{fieldIcons.last_name}</span>
                Last Name
              </label>
              <input
                className="w-full bg-white/80 backdrop-blur-sm rounded-xl px-4 py-3 border border-slate-200/60 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300 shadow-sm hover:shadow-md"
                placeholder="Doe"
                value={form.last_name}
                onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                onFocus={() => setFocusedField("last_name")}
                onBlur={() => setFocusedField(null)}
              />
            </motion.div>
          </div>

          {/* Gender */}
          <motion.div
            variants={inputVariants}
            animate={focusedField === "sex" ? "focused" : "unfocused"}
          >
            <label className="block text-sm font-medium text-slate-700 mb-2">
              <span className="mr-2">{fieldIcons.sex}</span>
              Gender
            </label>
            <select
              className="w-full bg-white/80 backdrop-blur-sm rounded-xl px-4 py-3 border border-slate-200/60 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300 shadow-sm hover:shadow-md appearance-none cursor-pointer"
              value={form.sex}
              onChange={(e) => setForm({ ...form, sex: e.target.value })}
              onFocus={() => setFocusedField("sex")}
              onBlur={() => setFocusedField(null)}
            >
              <option value="">Select Gender</option>
              <option value="M">Male</option>
              <option value="F">Female</option>
            </select>
          </motion.div>

          {/* Date of Birth */}
          <motion.div
            variants={inputVariants}
            animate={focusedField === "dob" ? "focused" : "unfocused"}
          >
            <label className="block text-sm font-medium text-slate-700 mb-2">
              <span className="mr-2">{fieldIcons.dob}</span>
              Date of Birth
            </label>
            <input
              type="date"
              className="w-full bg-white/80 backdrop-blur-sm rounded-xl px-4 py-3 border border-slate-200/60 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300 shadow-sm hover:shadow-md"
              value={form.dob}
              onChange={(e) => setForm({ ...form, dob: e.target.value })}
              onFocus={() => setFocusedField("dob")}
              onBlur={() => setFocusedField(null)}
            />
          </motion.div>

          {/* Bio */}
          <motion.div
            variants={inputVariants}
            animate={focusedField === "bio" ? "focused" : "unfocused"}
            className="relative"
          >
            <label className="block text-sm font-medium text-slate-700 mb-2">
              <span className="mr-2">{fieldIcons.bio}</span>
              About You
              <span className="text-xs text-slate-400 ml-2">({BIO_MAX} characters max)</span>
            </label>
            
            <div className="relative">
              <textarea
                ref={bioRef}
                className="w-full bg-white/80 backdrop-blur-sm rounded-xl px-4 py-3 border border-slate-200/60 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300 shadow-sm hover:shadow-md resize-none min-h-20 max-h-40"
                placeholder="Tell us about yourself..."
                value={form.bio}
                maxLength={BIO_MAX}
                onChange={(e) => handleBioChange(e.target.value)}
                onFocus={() => setFocusedField("bio")}
                onBlur={() => setFocusedField(null)}
                onPaste={(e) => {
                  const clipboard = (e.clipboardData || (window as any).clipboardData)?.getData("text") || "";
                  const allowed = BIO_MAX - form.bio.length;
                  if (allowed <= 0) {
                    e.preventDefault();
                    return;
                  }
                  if (clipboard.length > allowed) {
                    e.preventDefault();
                    const clipped = clipboard.slice(0, allowed);
                    handleBioChange(form.bio + clipped);
                  }
                }}
                onInput={adjustBioHeight}
              />
              
              {/* Character Counter */}
              <div className={`absolute bottom-2 right-3 text-xs font-medium transition-colors duration-300 ${
                characterCount >= BIO_MAX ? 'text-red-500' : 
                characterCount > BIO_MAX * 0.8 ? 'text-amber-500' : 'text-slate-400'
              }`}>
                {characterCount}/{BIO_MAX}
              </div>

              {/* Progress Bar */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-100 rounded-b-xl overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(characterCount / BIO_MAX) * 100}%` }}
                  transition={{ duration: 0.3 }}
                  className={`h-full transition-colors duration-300 ${
                    characterCount >= BIO_MAX ? 'bg-red-500' : 
                    characterCount > BIO_MAX * 0.8 ? 'bg-amber-500' : 'bg-blue-500'
                  }`}
                />
              </div>
            </div>

            {/* Warning Message */}
            <AnimatePresence>
              {characterCount >= BIO_MAX && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex items-center gap-2 text-red-500 text-xs mt-2"
                >
                  <span>⚠️</span>
                  <span>Maximum {BIO_MAX} characters reached</span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>

        {/* Submit Button */}
        <motion.button
          onClick={handleSubmit}
          disabled={loadingBasic}
          whileHover={{ scale: loadingBasic ? 1 : 1.02 }}
          whileTap={{ scale: loadingBasic ? 1 : 0.98 }}
          className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 rounded-xl font-semibold mt-8 shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loadingBasic ? (
            <div className="flex items-center justify-center gap-2">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
              />
              Saving...
            </div>
          ) : (
            "Continue to Questions"
          )}
        </motion.button>
      </motion.div>
    </div>
  );
}