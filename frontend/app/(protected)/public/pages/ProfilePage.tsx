"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useProfileApiStore } from "@/app/lib/profile-store";
import { useProfileImageStore } from "@/app/lib/image-store";
// import ProfileAvatar from "@/app/components/profile/modules/ProfileAvatar";
import ProfileStatus from "@/app/components/profile/modules/ProfileStatus";
import QuickPurchase from "@/app/components/profile/modules/QuickPurchase";
import ProfileFields from "@/app/components/profile/modules/profile-fields/index";
import AccountActions from "@/app/components/profile/modules/AccountActions";
import ProfileFieldModal from "../pages/ProfileFieldModal";
import { ProfileHeader } from "@/app/components/profile/modules/ProfileHeader";

export default function ProfilePage() {
  const { basic, loadingBasic, fetchBasic, saveBasic } = useProfileApiStore();
  const { fetchProfileImage } = useProfileImageStore();
  const [activeField, setActiveField] = useState<string | null>(null);
  const [showModal, setShowModal] = useState<boolean>(false);

  useEffect(() => {
    fetchBasic();
    fetchProfileImage();
  }, [fetchBasic, fetchProfileImage]);

  const isPremium = false;

  const handleFieldEdit = (fieldKey: string) => {
    setActiveField(fieldKey);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setTimeout(() => setActiveField(null), 300);
  };

  // FIXED: Proper save handler
  const handleSave = async (fieldKey: string, newValue: string) => {
    try {
      console.log(`Saving ${fieldKey}:`, newValue);
      
      // Create the data object and save it
      const data = { [fieldKey]: newValue };
      await saveBasic(data);
      
      // The store will update automatically and trigger re-renders
      // No need to manually update UI - Zustand handles this
      
    } catch (error) {
      console.error("Failed to save:", error);
      // The modal will stay open on error due to the throw in ProfileFieldModal
      throw error; // Re-throw to let ProfileFieldModal handle the error state
    }
  };

  if (loadingBasic || !basic) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center gap-3 text-slate-600"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-6 h-6 border-2 border-slate-400 border-t-transparent rounded-full"
          />
          Loading profile...
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 pb-20 pt-4 px-2">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
        className="max-w-lg mx-auto space-y-6"
      >
        {/* Profile Avatar Section */}
        {/* <ProfileAvatar basic={basic} /> */}
        <ProfileHeader
          basic={basic}
          isPremium={isPremium}
          editable={true}
          className="mb-8"
        />

        {/* Profile Status Section */} 
        <ProfileStatus />

        {/* Quick Purchase Section */}
        <QuickPurchase />

        {/* Profile Fields Section */}
        <ProfileFields 
          basic={basic} 
          onFieldEdit={handleFieldEdit}
        />

        {/* Account Actions Section */}
        <AccountActions />
      </motion.div>

      {/* Modal */}
      {activeField && (
        <ProfileFieldModal
          fieldKey={activeField}
          fieldLabel={getFieldLabel(activeField)}
          value={activeField ? (basic as any)[activeField] || "" : ""}
          isOpen={showModal}
          onClose={handleModalClose}
          onSave={handleSave} // This now properly saves and updates the store
        />
      )}
    </div>
  );
}

function getFieldLabel(fieldKey: string | null): string {
  const fields = [
    { label: "First Name", key: "first_name" },
    { label: "Last Name", key: "last_name" },
    { label: "Gender", key: "sex" },
    { label: "Birthday", key: "dob" },
    { label: "Bio", key: "bio" },
    { label: "Location", key: "location" },
  ];
  return fields.find((f) => f.key === fieldKey)?.label || "";
}