"use client";

import { useEffect, useOptimistic, useRef, useState, useTransition } from "react";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import { useDemoOverride } from "@/shared/lib/demo-override";
import { runServerAction } from "@/shared/lib/server-action/run-server-action";
import { showToast } from "@/shared/lib/toast";

import { disablePush, enablePush, isPushSupported, pushEndpointQueryOptions } from "../api/browser-subscription";
import { removeSubscription, saveSubscription } from "../api/subscription-actions";

export const usePushToggle = () => {
  const queryClient = useQueryClient();
  const isSupported = useDemoOverride(isPushSupported);

  const [hydrated, setHydrated] = useState(false);
  const [unsupported, setUnsupported] = useState(false);

  const pendingToggle = useRef(false);

  const isUnsupported = hydrated && (unsupported || !isSupported());

  const canLoadEndpoint = hydrated && !isUnsupported;
  const pushEndpointQuery = useQuery({ ...pushEndpointQueryOptions, enabled: canLoadEndpoint });
  const [checked, setOptimisticChecked] = useOptimistic(Boolean(pushEndpointQuery.data));
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setHydrated(true);
  }, []);

  const setConfirmedEndpoint = async (endpoint: string | null) => {
    await queryClient.cancelQueries({ queryKey: pushEndpointQueryOptions.queryKey });
    queryClient.setQueryData(pushEndpointQueryOptions.queryKey, endpoint);
  };

  const turnOn = async () => {
    const result = await enablePush();

    if (result.status === "unsupported") {
      setUnsupported(true);
      await setConfirmedEndpoint(null);
      showToast({ title: "이 브라우저에서는\n알림을 지원하지 않아요", variant: "warning" });
      return false;
    }

    if (result.status === "denied") {
      showToast({
        description: "브라우저나 기기 설정에서\n이 사이트의 알림을 허용해 주세요.",
        title: "알림이 차단돼 있어요",
        variant: "warning",
      });
      return false;
    }

    if (result.status === "dismissed") {
      showToast({
        description: "권한 창이 뜨지 않으면\n브라우저의 알림 설정에서 직접 허용해 주세요.",
        title: "알림 권한을 받지 못했어요",
        variant: "warning",
      });
      return false;
    }

    const saved = await runServerAction(() => saveSubscription(result.keys)).catch(() => undefined);
    if (saved?.status !== "success") {
      await queryClient.cancelQueries({ queryKey: pushEndpointQueryOptions.queryKey });
      const confirmedEndpoint = await queryClient.fetchQuery(pushEndpointQueryOptions).catch(() => null);
      if (confirmedEndpoint === result.keys.endpoint) return true;
      showToast({
        description: saved?.message ?? "연결을 확인하고 다시 시도해 주세요.",
        title: "알림을 켜지 못했어요",
        variant: "warning",
      });
      return false;
    }

    await setConfirmedEndpoint(result.keys.endpoint);
    return true;
  };

  const turnOff = async () => {
    const endpoint = await disablePush();
    await setConfirmedEndpoint(null);
    if (!endpoint) return true;

    const removed = await runServerAction(() => removeSubscription(endpoint));
    if (removed?.status === "error") {
      showToast({
        description: removed.message,
        title: "알림을 끄지 못했어요",
        variant: "warning",
      });
      return false;
    }
    return true;
  };

  const handleCheckedChange = (nextChecked: boolean) => {
    if (pendingToggle.current) return;
    pendingToggle.current = true;
    startTransition(async () => {
      setOptimisticChecked(nextChecked);
      try {
        const succeeded = await (nextChecked ? turnOn() : turnOff());
        if (succeeded) {
          showToast({ title: nextChecked ? "이 기기로 알림을 받아요" : "알림을 껐어요", variant: "success" });
        }
      } catch {
        showToast({
          title: nextChecked ? "알림을 켜지 못했어요" : "알림을 끄지 못했어요",
          variant: "error",
        });
      } finally {
        pendingToggle.current = false;
      }
    });
  };

  return {
    checked,
    isError: pushEndpointQuery.isError && pushEndpointQuery.data === undefined,
    isRetrying: pushEndpointQuery.isFetching,
    isPending: isPending || !hydrated || (canLoadEndpoint && pushEndpointQuery.isPending),
    isUnsupported,
    handleCheckedChange,
    retry: () => void pushEndpointQuery.refetch(),
  };
};
