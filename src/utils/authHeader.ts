import useAuthStore from "../store/authStore";

export const authHeaders = () => {
    const token = useAuthStore.getState().accessToken;

    return token
        ? {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
        : {};
};