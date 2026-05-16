"use client";

import useSWR from "swr";
import api from "@/lib/api";

const fetcher = (url) =>
  api.get(url).then((res) => {
    if (!res.data.success) throw new Error(res.data.message);
    return res.data.user;
  });

export function useAuth() {
  const { data, error, isLoading, mutate } = useSWR("/auth/me", fetcher, {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
  });

  return {
    user: data,
    isLoading,
    isAuthenticated: !!data,
    error,
    refresh: mutate,
  };
}

export default useAuth;
