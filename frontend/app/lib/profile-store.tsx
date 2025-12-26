"use client";

import { create } from "zustand";
import { api } from "@/app/lib/axios";

const extractError = (err: any) =>
  err?.response?.data?.detail ||
  err?.response?.data?.message ||
  JSON.stringify(err?.response?.data) ||
  err?.message ||
  "Unexpected error";

export type BasicProfile = {
  first_name?: string;
  last_name?: string | null;
  sex?: string;
  dob?: string;
  country?: number | null;
  city?: number | null;
  location?: string | null;
  bio?: string | null;
};

export type QuestionsPayload = Record<string, any>;

export interface ProfileState {
  basic: BasicProfile | null;
  questions: QuestionsPayload | null;

  loadingBasic: boolean;
  loadingQuestions: boolean;
  error: string | null;

  initProfile: () => Promise<void>;

  fetchBasic: () => Promise<void>;
  saveBasic: (data: BasicProfile) => Promise<void>;
  patchBasic: (data: Partial<BasicProfile>) => Promise<void>; // ✅ added here

  fetchQuestions: () => Promise<void>;
  saveQuestions: (data: QuestionsPayload) => Promise<void>;

  clear: () => void;
}

export const useProfileApiStore = create<ProfileState>((set, get) => ({
  basic: null,
  questions: null,

  loadingBasic: false,
  loadingQuestions: false,
  error: null,

  clear() {
    set({ basic: null, questions: null, error: null });
  },

  async initProfile() {
    await Promise.all([get().fetchBasic(), get().fetchQuestions()]);
  },

  async fetchBasic() {
    set({ loadingBasic: true, error: null });
    try {
      const res = await api.get("/profile/basic/");
      set({ basic: res.data, loadingBasic: false });
    } catch (err: any) {
      if (err?.response?.status === 404) {
        set({ basic: null, loadingBasic: false });
        return;
      }
      set({ error: extractError(err), loadingBasic: false });
    }
  },

  async saveBasic(data) {
    set({ loadingBasic: true, error: null });
    try {
      const exists = !!get().basic;
      const res = exists
        ? await api.patch("/profile/basic/", data)
        : await api.post("/profile/basic/", data);

      set({ basic: res.data, loadingBasic: false });
    } catch (err: any) {
      set({ error: extractError(err), loadingBasic: false });
      throw err;
    }
  },

  // ✅ PATCH only selected fields
  async patchBasic(data: Partial<BasicProfile>) {
    set({ loadingBasic: true, error: null });
    try {
      const res = await api.patch("/profile/basic/", data);
      set({ basic: res.data, loadingBasic: false });
    } catch (err: any) {
      set({ error: extractError(err), loadingBasic: false });
      throw err;
    }
  },

  async fetchQuestions() {
    set({ loadingQuestions: true, error: null });
    try {
      const res = await api.get("/profile/questions/");
      set({ questions: res.data, loadingQuestions: false });
    } catch (err: any) {
      if (err?.response?.status === 404) {
        set({ questions: null, loadingQuestions: false });
        return;
      }
      set({ error: extractError(err), loadingQuestions: false });
    }
  },

  async saveQuestions(data) {
    set({ loadingQuestions: true, error: null });
    try {
      const exists = !!get().questions;
      const res = exists
        ? await api.put("/profile/questions/", data)
        : await api.post("/profile/questions/", data);

      set({ questions: res.data, loadingQuestions: false });
    } catch (err: any) {
      set({ error: extractError(err), loadingQuestions: false });
      throw err;
    }
  },
}));

export default useProfileApiStore;
