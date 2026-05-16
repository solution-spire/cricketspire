"use client";

import { SWRConfig } from "swr";
import { Toaster } from "react-hot-toast";
import AuthProvider from "@/context/AuthProvider";

export function AppProviders({ children }) {
  return (
    <SWRConfig
      value={{
        revalidateOnFocus: true,
        dedupingInterval: 5000,
      }}
    >
      <AuthProvider>
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            className: "text-sm font-medium",
            style: {
              background: "#fff",
              color: "#0f172a",
              border: "1px solid #e2e8f0",
              borderRadius: "12px",
            },
          }}
        />
      </AuthProvider>
    </SWRConfig>
  );
}

export default AppProviders;
