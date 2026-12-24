"use client";

import { createContext, type ReactNode, useContext } from "react";

import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import { Glass } from "glisse";
import { motion, type Transition, useReducedMotion } from "motion/react";

import { RecordCreateButton } from "@/entities/record";
import { useRecordSearch } from "@/entities/record/ui/record-search-provider";
import { cn } from "@/shared/lib/utils";
import { IconButton } from "@/shared/ui/icon-button";
import { LiquidGlassButton } from "@/shared/ui/liquid-glass/button/liquid-glass-button";
import { PressScale } from "@/shared/ui/press-scale";

import { NotificationBell } from "./notification-bell";

const ToolbarContext = createContext<ReactNode>(null);

export function ToolbarProvider({ actions, children }: { actions: ReactNode; children: ReactNode }) {
  return <ToolbarContext.Provider value={actions}>{children}</ToolbarContext.Provider>;
}

export function HeaderActions() {
  const actions = useContext(ToolbarContext);
  return <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex justify-end">{actions}</div>;
}
const OPEN_SPRING: Transition = { type: "spring", bounce: 0, visualDuration: 0.3 };
const CLOSE_SPRING: Transition = { type: "spring", bounce: 0, visualDuration: 0.2, delay: 0.06 };
const INSTANT: Transition = { duration: 0 };
const MotionGlass = motion.create(Glass);

export function Toolbar({ memberId, createInNavigation = false }: { memberId: string; createInNavigation?: boolean }) {
  const reduceMotion = useReducedMotion();
  const search = useRecordSearch();
  const { open, searchable, places } = search;
  const searchLabel = places ? "저장한 장소 검색" : "기록 검색";

  const transition = (openTransition: Transition, closeTransition: Transition) =>
    reduceMotion ? INSTANT : open ? openTransition : closeTransition;

  return (
    <div className="@container flex w-full justify-end" ref={search.rowRef}>
      {searchable && (
        <PressScale className="pointer-events-auto shrink-0" disabled={open}>
          <MotionGlass
            animate={{ width: search.width }}
            className="toolbar relative flex h-(--toolbar-height) items-center overflow-hidden rounded-full"
            data-record-search={open ? "open" : undefined}
            initial={false}
            onAnimationComplete={search.handleWidthSettled}
            transition={transition(OPEN_SPRING, CLOSE_SPRING)}
          >
            <LiquidGlassButton
              aria-expanded={open}
              aria-label={open ? "검색 닫기" : searchLabel}
              className="relative shrink-0"
              onClick={open ? search.closeSearch : search.openSearch}
              ref={search.triggerRef}
              shape="circle"
              surface="group"
            >
              <MagnifyingGlassIcon aria-hidden="true" />
            </LiquidGlassButton>
            <motion.input
              animate={{ opacity: open ? 1 : 0 }}
              inert={!open}
              aria-label={searchLabel + "어"}
              className={cn(
                "absolute inset-x-12 inset-y-0 min-w-0 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:appearance-none",
                !open && "pointer-events-none",
              )}
              enterKeyHint="search"
              initial={false}
              maxLength={100}
              onChange={(event) => search.setDraft(event.target.value)}
              onKeyDown={search.handleKeyDown}
              placeholder={places ? "저장한 장소 이름 또는 주소" : "활동, 메모, 장소, 지역으로 검색"}
              ref={search.inputRef}
              tabIndex={open ? 0 : -1}
              transition={transition({ duration: 0.18, delay: 0.05 }, { duration: 0.08 })}
              type="search"
              value={search.draft}
            />
            <motion.div
              animate={{ opacity: open && search.draft ? 1 : 0, scale: open ? 1 : 0.6 }}
              className="absolute top-0 right-1"
              inert={!open || !search.draft}
              initial={false}
              transition={transition(
                { type: "spring", bounce: 0, visualDuration: 0.2, delay: 0.08 },
                { duration: 0.08 },
              )}
            >
              <IconButton
                aria-label="검색어 지우기"
                className="size-11 rounded-full text-muted-foreground"
                icon={XIcon}
                iconSize={20}
                onClick={search.clearDraft}
                size="lg"
              />
            </motion.div>
          </MotionGlass>
        </PressScale>
      )}
      <motion.div
        animate={{ width: open ? 0 : "auto", opacity: open ? 0 : 1 }}
        className="pointer-events-auto flex shrink-0 items-center justify-end"
        inert={open}
        initial={false}
        transition={transition(OPEN_SPRING, CLOSE_SPRING)}
      >
        <div className={cn("flex shrink-0 items-center gap-2", searchable && "pl-2")}>
          {!createInNavigation && <RecordCreateButton />}
          <NotificationBell memberId={memberId} />
        </div>
      </motion.div>
    </div>
  );
}
