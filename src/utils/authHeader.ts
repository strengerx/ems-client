import useAuthStore from "../store/authStore";

export function browserKey() {
    const existing = localStorage.getItem("ems-browser");
    if (existing) return existing;
    const key = Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,"0")).join("");
    localStorage.setItem("ems-browser",key);
    return key;
}

export const authHeaders = () => {
    const token = useAuthStore.getState().accessToken;

    return token
        ? {
            headers: {
                "x-ems-browser": browserKey(),
                Authorization: `Bearer ${token}`,
            },
        }
        : {};
};