"use client";

import useSWR from "swr";
import api from "@/lib/api";

export function useApi(key, fetcherFn) {
  return useSWR(key, fetcherFn, { revalidateOnFocus: true });
}

export function fetcher(url) {
  return api.get(url).then((r) => {
    if (r.data.success === false) throw new Error(r.data.message);
    return r.data;
  });
}

export default useApi;
