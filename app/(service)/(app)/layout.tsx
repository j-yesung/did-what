import { type ReactNode, Suspense } from "react";

import { headers } from "next/headers";

import { AppLoading } from "@/app/ui/app-loading";
import { AppLoadingFallback, AppShown } from "@/app/ui/app-loading-fallback";
import { AppRouteTransitions } from "@/app/ui/app-route-transitions";
import { requireMember } from "@/entities/member/server";
import { RecordSearchProvider } from "@/entities/record/ui/record-search-provider";
import { RETURN_TO_HEADER } from "@/shared/lib/navigation/return-to";
import { PageBackSlot } from "@/shared/ui/layouts/page-back-button";
import { BottomNavigation } from "@/widgets/bottom-navigation";
import { RecordRouteSheet } from "@/widgets/record-detail";
import { Toolbar, ToolbarProvider } from "@/widgets/toolbar/ui/toolbar";

export const dynamic = "force-dynamic";

export default async function Layout({ children }: { children: ReactNode }) {
  const requestHeaders = await headers();
  const isHome = requestHeaders.get(RETURN_TO_HEADER)?.split("?")[0] === "/";

  return (
    <Suspense fallback={<AppLoadingFallback hold={isHome} />}>
      <AuthenticatedApp>{children}</AuthenticatedApp>
    </Suspense>
  );
}

async function AuthenticatedApp({ children }: { children: ReactNode }) {
  const { member } = await requireMember();

  return (
    <RecordSearchProvider>
      <AppShown />
      <ToolbarProvider actions={<Toolbar memberId={member.id} createInNavigation />}>
        <PageBackSlot />
        <AppRouteTransitions>{children}</AppRouteTransitions>
      </ToolbarProvider>
      <BottomNavigation createHref="/records/new?from=tab-bar" createStyle="separate" initialLoading={<AppLoading />} />
      <RecordRouteSheet member={{ avatar_id: member.avatar_id, id: member.id, name: member.name }} />
    </RecordSearchProvider>
  );
}
