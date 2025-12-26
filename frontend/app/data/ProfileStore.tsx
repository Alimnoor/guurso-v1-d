// /src/data/profileStore.ts
"use client";

import { create } from "zustand";
import { api } from "../lib/axios";
import { ProfileSchema, type Profile } from "../data/schema/Profile";

interface ProfileState {
  profile: Profile | null;
  loading: boolean;
  error: string | null;
  fetchProfile: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  setProfile: (profile: Profile) => void;
  clearProfile: () => void;
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  profile: null,
  loading: false,
  error: null,

  /** 
   * Only fetch if profile is not already in store.
   * Prevents double calls or race conditions. 
   */
  fetchProfile: async () => {
    if (get().profile || get().loading) return;
    await get().refreshProfile();
  },

  /** 
   * Always hits API to get the latest profile data. 
   * Called by fetchProfile() or after profile update.
   */
  refreshProfile: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get("/profile/me/");
      const parsed = ProfileSchema.parse(res.data); // ✅ must use res.data, not res directly
      set({ profile: parsed, loading: false });
    } catch (err: any) {
      const message =
        err instanceof Error ? err.message : "Failed to load profile";
      set({ error: message, loading: false });
    }
  },

  /** Update current store manually (useful after edit form success) */
  setProfile: (profile) => set({ profile }),

  /** Clear all data (e.g., on logout) */
  clearProfile: () => set({ profile: null }),
}));
