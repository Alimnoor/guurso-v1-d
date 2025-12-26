// stores/profile-image-store.ts
"use client";

import { create } from "zustand";
import { api } from "@/app/lib/axios";

interface ProfileImage {
  image: string;
  uuid: string;
  uploaded_at: string;
}

interface ProfileImageState {
  image: ProfileImage | null;
  loading: boolean;
  error: string | null;
  uploadProgress: number;

  fetchProfileImage: () => Promise<void>;
  uploadProfileImage: (file: File) => Promise<void>;
  deleteProfileImage: () => Promise<void>;
  setUploadProgress: (progress: number) => void;
  clearError: () => void;
}

export const useProfileImageStore = create<ProfileImageState>((set, get) => ({
  image: null,
  loading: false,
  error: null,
  uploadProgress: 0,

  fetchProfileImage: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get("/profile/image/");
      set({ image: res.data, loading: false });
    } catch (err: any) {
      if (err?.response?.status === 404) {
        set({ image: null, loading: false });
        return;
      }
      set({ error: err?.response?.data?.message || "Failed to fetch image", loading: false });
    }
  },

  uploadProfileImage: async (file: File) => {
    set({ loading: true, error: null, uploadProgress: 0 });
    
    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await api.put("/profile/image/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        onUploadProgress: (progressEvent) => {
          const progress = progressEvent.total ? 
            Math.round((progressEvent.loaded * 100) / progressEvent.total) : 0;
          set({ uploadProgress: progress });
        },
      });
      
      set({ image: res.data, loading: false, uploadProgress: 0 });
    } catch (err: any) {
      set({ 
        error: err?.response?.data?.message || "Failed to upload image", 
        loading: false, 
        uploadProgress: 0 
      });
      throw err;
    }
  },

  deleteProfileImage: async () => {
    set({ loading: true, error: null });
    try {
      await api.delete("/profile/image/");
      set({ image: null, loading: false });
    } catch (err: any) {
      set({ error: err?.response?.data?.message || "Failed to delete image", loading: false });
      throw err;
    }
  },

  setUploadProgress: (progress: number) => {
    set({ uploadProgress: progress });
  },

  clearError: () => {
    set({ error: null });
  },
}));