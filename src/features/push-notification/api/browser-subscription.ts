import { queryOptions } from "@tanstack/react-query";

import { createClient } from "@/shared/api/supabase/client";
import { getPushEndpoint, unsubscribePush } from "@/shared/lib/push/get-push-endpoint";

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

const SERVICE_WORKER_PATH = "/sw.js";

export const pushEndpointQueryOptions = queryOptions({
  queryKey: ["push-endpoint"],
  networkMode: "always",
  queryFn: async ({ signal }) => {
    if (!isPushSupported() || Notification.permission !== "granted") return null;

    const endpoint = await getPushEndpoint();
    if (!endpoint) return null;

    const { data, error } = await createClient()
      .from("push_subscriptions")
      .select("endpoint")
      .eq("endpoint", endpoint)
      .abortSignal(signal)
      .maybeSingle();

    if (error) throw error;
    return data?.endpoint ?? null;
  },
  refetchOnWindowFocus: true,
  staleTime: 0,
});

type PushKeys = {
  auth: string;
  endpoint: string;
  p256dh: string;
};

export type EnablePushResult =
  | { keys: PushKeys; status: "granted" }
  | { status: "denied" }
  | { status: "dismissed" }
  | { status: "unsupported" };

const toApplicationServerKey = (base64Url: string) => {
  const padded = base64Url.padEnd(base64Url.length + ((4 - (base64Url.length % 4)) % 4), "=");
  const binary = atob(padded.replace(/-/g, "+").replace(/_/g, "/"));

  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
};

export const isPushSupported = () => {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window &&
    Boolean(VAPID_PUBLIC_KEY)
  );
};

export const enablePush = async (): Promise<EnablePushResult> => {
  if (!isPushSupported()) return { status: "unsupported" };

  const permission = await Notification.requestPermission();
  if (permission === "denied") return { status: "denied" };
  if (permission !== "granted") return { status: "dismissed" };

  const registration = await navigator.serviceWorker.register(SERVICE_WORKER_PATH);
  await navigator.serviceWorker.ready;

  const subscription =
    (await registration.pushManager.getSubscription()) ??
    (await registration.pushManager.subscribe({
      applicationServerKey: toApplicationServerKey(VAPID_PUBLIC_KEY as string),
      userVisibleOnly: true,
    }));

  const { auth, p256dh } = subscription.toJSON().keys ?? {};
  if (!auth || !p256dh) return { status: "unsupported" };

  return { keys: { auth, endpoint: subscription.endpoint, p256dh }, status: "granted" };
};

export const disablePush = async () => (isPushSupported() ? unsubscribePush() : null);
