import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import useAuthStore from "./store/authStore";
import { useLiveDeviceStore } from "./store/useLiveDeviceStore";
import { api } from "./services/operations";

const queryClient = new QueryClient();
useAuthStore.subscribe((next, previous) => {
  if (next.accessToken !== previous.accessToken) {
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
