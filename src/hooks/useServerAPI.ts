import { useEffect, useState } from "react";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

const useServerAPI = <T,>(endpoint: string) => {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();

        const fetchResource = async () => {
            setLoading(true);
            setError(null);

            try {
                const response = await axios.get<T>(
                    `${API_URL}${endpoint}`,
                    { signal: controller.signal }
                );

                setData(response.data);
            } catch (err) {
                if (axios.isCancel(err)) return;

                setError(
                    err instanceof Error
                        ? err.message
                        : "An unknown error occurred"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchResource();

        return () => controller.abort();
    }, [endpoint]);

    return { data, loading, error };
};

export default useServerAPI;