"use client";

import { type ComponentProps, type ReactNode, useEffect, useState, useSyncExternalStore } from "react";

import { GearIcon, HouseIcon, MapPinIcon, NotepadIcon } from "@phosphor-icons/react";
import { TabBar } from "glisse";
import { usePathname } from "next/navigation";

import { cn } from "@/shared/lib/utils";
import { PressLink } from "@/shared/ui/press-link";

import "./navigation.css";

const TABS = [
  { href: "/", icon: HouseIcon, label: "홈" },
  { href: "/records", icon: NotepadIcon, label: "기록" },
  { href: "/places", icon: MapPinIcon, label: "장소" },
  { href: "/settings", icon: GearIcon, label: "설정" },
];

const TabLink = (props: ComponentProps<typeof PressLink>) => <PressLink prefetch {...props} />;

const SIMPLIFIED_NAVIGATION_QUERY =
  "(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)";

const subscribeSimplifiedNavigation = (onChange: () => void) => {
  const media = window.matchMedia(SIMPLIFIED_NAVIGATION_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};
const getSimplifiedNavigation = () => window.matchMedia(SIMPLIFIED_NAVIGATION_QUERY).matches;
const getServerSimplifiedNavigation = () => false;

export function BottomNavigation({ initialLoading }: { initialLoading: ReactNode }) {
  const [starting, setStarting] = useState(true);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setStarting(false));
    return () => cancelAnimationFrame(frame);
  }, []);
  const pathname = usePathname() ?? "";
  const simplifiedNavigation = useSyncExternalStore(
    subscribeSimplifiedNavigation,
    getSimplifiedNavigation,
    getServerSimplifiedNavigation,
  );

  if (!TABS.some((tab) => tab.href === pathname)) return null;

  const items = TABS.map(({ href, icon: TabIcon, label }) => ({
    href,
    value: href,
    label,
    icon: (
      <>
        <TabIcon aria-hidden="true" data-tab-icon="line" weight="thin" />
        <TabIcon aria-hidden="true" data-tab-icon="fill" weight="fill" />
      </>
    ),
  }));

  return (
    <>
      {starting && <div className="fixed inset-0 z-50">{initialLoading}</div>}
      <div
        className={cn(
          "pointer-events-none fixed inset-x-0 z-40 pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]",
          "bottom-(--nav-bottom-offset) [body:not(:has(main))_&]:invisible",
        )}
      >
        {simplifiedNavigation ? (
          <nav aria-label="주요 메뉴" className="bottom-navigation-static">
            {items.map(({ href, icon, label }) => (
              <TabLink aria-current={href === pathname ? "page" : undefined} href={href} key={href}>
                {icon}
                <span>{label}</span>
              </TabLink>
            ))}
          </nav>
        ) : (
          <TabBar
            aria-label="주요 메뉴"
            className="bottom-navigation-glisse"
            data-plain=""
            items={items}
            link={TabLink}
            value={pathname}
          />
        )}
      </div>
    </>
  );
}
