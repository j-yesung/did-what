"use client";

import { BellIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";

import { unreadNotificationCountQueryOptions } from "@/entities/notification";
import { LiquidGlassButton } from "@/shared/ui/liquid-glass/button/liquid-glass-button";
import { PressLink } from "@/shared/ui/press-link";

type NotificationBellProps = {
  memberId: string;
};

export function NotificationBell({ memberId }: NotificationBellProps) {
  const unreadQuery = useQuery(unreadNotificationCountQueryOptions(memberId));

  const count = unreadQuery.data ?? 0;
  const accessibilityLabel = count > 0 ? "새 알림 있음" : "알림";

  return (
    <LiquidGlassButton
      aria-label={accessibilityLabel}
      nativeButton={false}
      render={<PressLink href="/notifications" prefetch />}
      shape="circle"
    >
      <span className="relative">
        <BellIcon aria-hidden="true" />
        {count > 0 && <span aria-hidden="true" className="absolute top-0 right-0.5 size-2 rounded-full bg-primary" />}
      </span>
    </LiquidGlassButton>
  );
}
