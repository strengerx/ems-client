import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import useAuthStore from "./store/authStore";
import { useLiveDeviceStore } from "./store/useLiveDeviceStore";
import { api } from "./services/operations";

import { jwtDecode } from "jwt-decode";

import { applyTheme } from "./utils/theme";
applyTheme();
const queryClient = new QueryClient();
let expiryTimer: ReturnType<typeof setTimeout>;
function scheduleExpiry(token: string | null) {
    clearTimeout(expiryTimer);
    if (!token) return;
    let deadline = 0;
    try { deadline = (jwtDecode(token).exp ?? 0) * 1000; } catch { /* invalid local session */ }
    const check = () => {
        if (useAuthStore.getState().accessToken !== token) return;
        const remaining = deadline - Date.now();
        if (remaining > 0) expiryTimer = setTimeout(check, Math.min(remaining, 2147483647));
        else useAuthStore.getState().logout();
    };
    check();
}
scheduleExpiry(useAuthStore.getState().accessToken);
useAuthStore.subscribe((next, previous) => {
  if (next.accessToken !== previous.accessToken) {
    scheduleExpiry(next.accessToken);
    queryClient.clear();
    useLiveDeviceStore.getState().clear();
  }
});
api.interceptors.response.use(response => response, error => {
  const state = useAuthStore.getState();
  if (error.response?.status === 401 && error.config?.headers?.Authorization === "Bearer " + state.accessToken) state.logout();
  return Promise.reject(error);
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
)
