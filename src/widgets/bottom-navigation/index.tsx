"use client";

import { type ComponentProps, type ReactNode, useEffect, useState, useSyncExternalStore } from "react";

import { GearIcon, HouseIcon, MapPinIcon, NotepadIcon } from "@phosphor-icons/react";
import { TabBar, type TabBarItem } from "glisse";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { NotePencilRoundedIcon } from "@/shared/assets/icons/note-pencil-rounded";
import { cn } from "@/shared/lib/utils";
import { LiquidGlassButton } from "@/shared/ui/liquid-glass/button/liquid-glass-button";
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

type BottomNavigationProps = {
  initialLoading: ReactNode;
  createHref?: string;
  createStyle?: "plain" | "soft" | "separate";
};
export function BottomNavigation({ initialLoading, createHref, createStyle = "plain" }: BottomNavigationProps) {
  const [starting, setStarting] = useState(true);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setStarting(false));
    return () => cancelAnimationFrame(frame);
  }, []);
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const simplifiedNavigation = useSyncExternalStore(
    subscribeSimplifiedNavigation,
    getSimplifiedNavigation,
    getServerSimplifiedNavigation,
  );

  if (!TABS.some((tab) => tab.href === pathname)) return null;

  const items: (TabBarItem & { href: string })[] = TABS.map(({ href, icon: TabIcon, label }) => ({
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

  const separate = createHref && createStyle === "separate";
  if (createHref && !separate) {
    items.splice(2, 0, {
      href: createHref,
      value: "/records/new",
      label: <span className="sr-only">기록 남기기</span>,
      icon: (
        <span
          aria-hidden="true"
          className={cn(
            "grid size-10 place-items-center rounded-full text-foreground",
            createStyle === "soft" && "bg-foreground/8",
          )}
        >
          <NotePencilRoundedIcon className="size-6" />
        </span>
      ),
    });
  }

  return (
    <>
      {starting && <div className="fixed inset-0 z-50">{initialLoading}</div>}
      <div
        className={cn(
          "pointer-events-none fixed inset-x-0 z-40 pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]",
          "bottom-(--nav-bottom-offset) [body:not(:has(main))_&]:invisible",
        )}
      >
        <div className={separate ? "navigation-with-action" : "contents"}>
          {simplifiedNavigation ? (
            <nav
              aria-label="주요 메뉴"
              className="bottom-navigation-static"
              data-create={(createHref && !separate) || undefined}
            >
              {items.map(({ href, icon, label, value }) => (
                <TabLink aria-current={value === pathname ? "page" : undefined} href={href} key={href}>
                  {icon}
                  <span>{label}</span>
                </TabLink>
              ))}
            </nav>
          ) : (
            <TabBar
              aria-label="주요 메뉴"
              className="bottom-navigation-glisse"
              data-create={(createHref && !separate) || undefined}
              data-plain=""
              items={items}
              link={TabLink}
              value={pathname}
            />
          )}
          {separate && (
            <LiquidGlassButton
              aria-label="기록 남기기"
              className="pointer-events-auto size-(--nav-height) shrink-0"
              nativeButton={false}
              render={
                <Link
                  href={createHref}
                  onNavigate={(event) => {
                    event.preventDefault();
                    router.push(createHref);
                  }}
                  prefetch
                />
              }
              shape="circle"
            >
              <NotePencilRoundedIcon aria-hidden="true" />
            </LiquidGlassButton>
          )}
        </div>
      </div>
    </>
  );
}
