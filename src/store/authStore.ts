import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthState } from "../types/authstate";

const useAuthStore = create<AuthState>()(persist((set) => ({
    user: null,
    accessToken: null,
    isAuthenticated: false,

    login: (user, token) => set({ user, accessToken: token, isAuthenticated: true }),
    logout: () => set({ user: null, accessToken: null, isAuthenticated: false, }),

}), { name: "auth-store" }))


export default useAuthStore