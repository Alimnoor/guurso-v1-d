"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { useProfileApiStore } from "@/app/lib/profile-store";

interface ProfileFieldModalProps {
  fieldKey: string;
  fieldLabel: string;
  value: string;
  isOpen?: boolean;
  onClose: () => void;
  onSave?: (fieldKey: string, newValue: string) => void;
}

export default function ProfileFieldModal({
  fieldKey,
  fieldLabel,
  value,
  isOpen,
  onClose,
  onSave,
}: ProfileFieldModalProps) {
  const [inputValue, setInputValue] = useState(value);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { patchBasic } = useProfileApiStore();

  // Character limits
  const limits = {
    first_name: 30,
    last_name: 30,
    bio: 150,
    location: 100,
  };

  useEffect(() => {
    setInputValue(value);
    setIsDirty(false);
    setError(null);
  }, [value, fieldKey]);

  // Validation functions
  const validateName = (text: string): boolean => {
    return /^[A-Za-z\s]*$/.test(text) && text.length <= limits.first_name;
  };

  const validateBio = (text: string): boolean => {
    return text.length <= limits.bio;
  };

  const validateLocation = (text: string): boolean => {
    return text.length <= limits.location;
  };

  const validateField = (text: string): boolean => {
    switch (fieldKey) {
      case 'first_name':
      case 'last_name':
        return validateName(text);
      case 'bio':
        return validateBio(text);
      case 'location':
        return validateLocation(text);
      default:
        return true;
    }
  };

  const getErrorMessage = (text: string): string | null => {
    if (fieldKey === 'first_name' || fieldKey === 'last_name') {
      if (!/^[A-Za-z\s]*$/.test(text)) {
        return "Only letters A-Z and spaces are allowed";
      }
      if (text.length > limits.first_name) {
        return `Maximum ${limits.first_name} characters allowed`;
      }
    }
    
    if (fieldKey === 'bio' && text.length > limits.bio) {
      return `Maximum ${limits.bio} characters allowed`;
    }
    
    if (fieldKey === 'location' && text.length > limits.location) {
      return `Maximum ${limits.location} characters allowed`;
    }
    
    return null;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    setIsDirty(newValue !== value);
    
    const errorMsg = getErrorMessage(newValue);
    setError(errorMsg);
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    setIsDirty(e.target.value !== value);
    setError(null);
  };

  const handleSave = async () => {
    if (!isDirty || error) {
      onClose();
      return;
    }

    if (!validateField(inputValue)) {
      setError("Please fix validation errors before saving");
      return;
    }

    if (onSave) {
      try {
        setSaving(true);
        await Promise.resolve(onSave(fieldKey, inputValue));
      } catch (err) {
        console.error("onSave handler failed", err);
      } finally {
        setSaving(false);
        onClose();
      }
      return;
    }

    try {
      setSaving(true);
      await patchBasic({ [fieldKey]: inputValue });
      setIsDirty(false);
      setSaving(false);
      onClose();
    } catch (err) {
      setSaving(false);
      console.error("Failed to save profile field", err);
    }
  };

  const handleCancel = () => {
    setInputValue(value);
    setIsDirty(false);
    setError(null);
    onClose();
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      handleCancel();
    }
  };

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCancel();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const isTextArea = fieldKey === 'bio';
  const isDateField = fieldKey === 'dob';
  const hasCharacterLimit = ['first_name', 'last_name', 'bio', 'location'].includes(fieldKey);
  
  const getCurrentCount = () => {
    switch (fieldKey) {
      case 'first_name':
      case 'last_name':
        return inputValue.length;
      case 'bio':
        return inputValue.length;
      case 'location':
        return inputValue.length;
      default:
        return 0;
    }
  };

  const getMaxCount = () => {
    return limits[fieldKey as keyof typeof limits] || 0;
  };

  const getProgressColor = () => {
    const count = getCurrentCount();
    const max = getMaxCount();
    const percentage = (count / max) * 100;
    
    if (percentage > 90) return 'bg-red-500';
    if (percentage > 75) return 'bg-yellow-500';
    return 'bg-blue-500';
  };

  const renderInputField = () => {
    if (isDateField) {
      return (
        <div className="space-y-3">
          <div className="relative">
            <input
              type="date"
              value={inputValue}
              onChange={handleDateChange}
              className="w-full p-4 border-2 border-slate-200 rounded-2xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 bg-white text-slate-800 font-medium"
              autoFocus
            />
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
              <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
          <p className="text-sm text-slate-500 text-center">
            Select your date of birth
          </p>
        </div>
      );
    }

    if (isTextArea) {
      return (
        <div className="space-y-3">
          <div className="relative">
            <textarea
              value={inputValue}
              onChange={handleInputChange}
              placeholder={`Tell us about yourself...`}
              className="w-full h-32 p-4 border-2 border-slate-200 rounded-2xl resize-none focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 bg-white text-slate-800 font-medium"
              autoFocus
            />
            {hasCharacterLimit && (
              <div className="absolute bottom-3 right-3">
                <span className={`text-xs font-medium ${
                  getCurrentCount() > limits.bio * 0.9 ? 'text-red-500' : 
                  getCurrentCount() > limits.bio * 0.75 ? 'text-yellow-500' : 'text-slate-400'
                }`}>
                  {getCurrentCount()}/{limits.bio}
                </span>
              </div>
            )}
          </div>
          {hasCharacterLimit && (
            <div className="w-full bg-slate-100 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all duration-300 ${getProgressColor()}`}
                style={{ width: `${Math.min((getCurrentCount() / getMaxCount()) * 100, 100)}%` }}
              />
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <div className="relative">
          <input
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            placeholder={`Enter your ${fieldLabel.toLowerCase()}...`}
            className="w-full p-4 border-2 border-slate-200 rounded-2xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 bg-white text-slate-800 font-medium pr-20"
            autoFocus
          />
          {hasCharacterLimit && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                getCurrentCount() > getMaxCount() * 0.9 ? 'bg-red-100 text-red-700' : 
                getCurrentCount() > getMaxCount() * 0.75 ? 'bg-yellow-100 text-yellow-700' : 'bg-slate-100 text-slate-500'
              }`}>
                {getCurrentCount()}/{getMaxCount()}
              </span>
            </div>
          )}
        </div>
        {hasCharacterLimit && (
          <div className="w-full bg-slate-100 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${getProgressColor()}`}
              style={{ width: `${Math.min((getCurrentCount() / getMaxCount()) * 100, 100)}%` }}
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <AnimatePresence>
      {(isOpen ?? true) && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={handleBackdropClick}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl border border-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-bold text-slate-800">
                  Edit {fieldLabel}
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  {isDateField ? 'Select your date of birth' : 
                   isTextArea ? 'Share something about yourself' : 
                   `Update your ${fieldLabel.toLowerCase()}`}
                </p>
              </div>
              <button
                onClick={handleCancel}
                className="w-10 h-10 rounded-xl hover:bg-slate-100 flex items-center justify-center transition-all duration-200 hover:scale-110"
              >
                <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Input Field */}
            <div className="mb-6">
              {renderInputField()}
              
              {/* Error Message */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 mt-3 p-3 bg-red-50 border border-red-200 rounded-xl"
                >
                  <svg className="w-4 h-4 text-red-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm text-red-700">{error}</span>
                </motion.div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleCancel}
                disabled={saving}
                className="flex-1 py-3.5 px-4 bg-slate-100 text-slate-700 font-semibold rounded-xl hover:bg-slate-200 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={!isDirty || saving || !!error}
                className={`flex-1 py-3.5 px-4 font-semibold rounded-xl transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed hover:scale-105 active:scale-95 ${
                  isDirty && !error
                    ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30'
                    : 'bg-slate-300 text-slate-500'
                }`}
              >
                {saving ? (
                  <div className="flex items-center justify-center gap-2">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                    />
                    Saving...
                  </div>
                ) : (
                  'Save Changes'
                )}
              </button>
            </div>

            {/* Status Messages */}
            {isDirty && !error && (
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm text-slate-500 mt-3 text-center flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                You have unsaved changes
              </motion.p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}