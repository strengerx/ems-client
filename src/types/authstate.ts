import type { User } from "./authuser";

export interface AuthState {
    user: User | null;
    accessToken: string | null;
    isAuthenticated: boolean;

    login: (user: User, token: string) => void;
    logout: () => void;
}

