"use client";

import { type ComponentType, type ReactNode, useEffect, useRef, useState } from "react";

import {
  ArrowSquareOutIcon,
  BellIcon,
  CaretDownIcon,
  ChatCircleIcon,
  CheckIcon,
  GearIcon,
  HouseIcon,
  type IconProps,
  MapPinIcon,
  NotePencilIcon,
  NotepadIcon,
} from "@phosphor-icons/react";

import { THEME_OPTIONS, type Theme } from "@/features/switch-theme/model/theme";
import { FOCUS_RING } from "@/shared/lib/interaction";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog, ConfirmDialogCancelButton } from "@/shared/ui/confirm-dialog";

import { DEMO_APP_PATH, toDemoHref } from "../lib/demo-href";
import {
  type DemoAppMessage,
  type DemoCommand,
  type DemoSnapshot,
  readDemoAppMessage,
  toCommandMessage,
} from "../lib/messages";
import { ANNIVERSARY_CARD_STYLE_PARAM, ANNIVERSARY_CARD_STYLES, getAnniversaryCardStyle } from "../model/anniversaries";
import { DEMO_RECORD_IDS } from "../model/seed";
import { clearDemoStorage } from "../model/store";

type EntryId = "comments" | "create" | "home" | "notifications" | "places" | "records" | "settings";

type Entry = {
  guide: string;
  icon: ComponentType<IconProps>;
  id: EntryId;
  label: string;
  path: string;
};

const ENTRIES: Entry[] = [
  {
    guide: "홈의 기념일 카드를 눌러 목록을 열어 보세요. 목록에서 기념일을 추가하거나 수정·삭제할 수 있어요.",
    icon: HouseIcon,
    id: "home",
    label: "홈",
    path: "/",
  },
  {
    guide:
      "검색과 필터로 기록을 찾고 오른쪽 위 버튼으로 달력과 목록을 바꿔 보세요. 기록 상세의 ⋮를 누르면 수정·삭제 버튼이 나타나고, 내 댓글은 길게 누르면 지울 수 있어요. 상세 화면은 아래로 끌어내려 닫아요.",
    icon: NotepadIcon,
    id: "records",
    label: "기록 둘러보기",
    path: "/records?view=list",
  },
  {
    guide:
      "빈칸을 눌러 문장을 채우면 하루가 남아요. 장소를 고르면 카테고리, 한 일 칸이 이어서 열리고, 쓰다가 나가면 확인 창이 떠요. 장소는 ‘카페’, ‘해변’으로 찾아보세요(샘플 결과).",
    icon: NotePencilIcon,
    id: "create",
    label: "하루 기록하기",
    path: "/records/new",
  },
  {
    guide:
      "저장한 장소를 눌러 그곳의 기록을 보고, 장소 상세의 휴지통 버튼으로 저장을 해제해 보세요. ‘카페’로 검색하면 샘플 장소를 저장할 수 있어요.",
    icon: MapPinIcon,
    id: "places",
    label: "장소 모아보기",
    path: "/places",
  },
  {
    guide:
      "지금 사용자 이름으로 댓글을 남겨 보세요. 내 댓글만 길게 눌러 지울 수 있어요. 사용자를 바꾸면 차이를 볼 수 있어요.",
    icon: ChatCircleIcon,
    id: "comments",
    label: "댓글 남기기",
    path: `/records/${DEMO_RECORD_IDS.hangang}`,
  },
  {
    guide: "알림을 눌러 연결된 기록과 댓글을 본 뒤 아래로 끌어내려 돌아와 보세요. ‘모두 읽음’으로 점을 지울 수 있어요.",
    icon: BellIcon,
    id: "notifications",
    label: "알림에서 이동",
    path: "/notifications",
  },
  {
    guide:
      "프로필 사진을 등록하고 만난 날과 화면 모드를 바꿔 보세요. 사진은 이 탭에만 남아요. 만난 날을 바꾸면 홈의 함께한 날이 따라 바뀌어요.",
    icon: GearIcon,
    id: "settings",
    label: "설정",
    path: "/settings",
  },
];

const getEntryIds = (path: string): EntryId[] => {
  const pathname = path.split(/[?#]/)[0];
  if (pathname === "/") return ["home"];
  if (pathname === "/records/new") return ["create"];
  if (pathname === "/records") return ["records"];
  if (/^\/records\/[^/]+\/edit$/.test(pathname)) return ["records", "comments"];
  if (/^\/records\/[^/]+$/.test(pathname)) return ["comments", "records", "notifications", "places", "home"];
  if (pathname === "/places" || pathname.startsWith("/places/")) return ["places"];
  if (pathname === "/notifications") return ["notifications"];
  if (pathname === "/settings" || pathname === "/members/select") return ["settings"];
  return [];
};

const isFormPath = (path: string) => /^\/records\/(new|[^/?#]+\/edit)(?:[?#]|$)/.test(path);

const THEME_LABELS: Record<Theme, string> = { dark: "어두운 화면", light: "밝은 화면", system: "시스템" };

function SectionTitle({ children }: { children: ReactNode }) {
  return <h3 className="font-semibold text-muted-foreground text-xs">{children}</h3>;
}

function ChoiceButton({
  children,
  disabled,
  onClick,
  pressed,
}: {
  children: ReactNode;
  disabled?: boolean;
  onClick: () => void;
  pressed: boolean;
}) {
  return (
    <button
      aria-pressed={pressed}
      className={cn(
        "inline-flex min-h-9 items-center gap-1 rounded-lg border px-2.5 font-medium text-[13px] disabled:cursor-not-allowed disabled:opacity-50",
        pressed ? "border-primary bg-primary/10 font-semibold text-accent-text" : "bg-background hover:bg-muted",
        FOCUS_RING,
      )}
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      {pressed ? <CheckIcon aria-hidden="true" className="size-3.5" weight="bold" /> : null}
      {children}
    </button>
  );
}

function ActionButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <Button
      className="justify-start"
      color="dark"
      fullWidth
      onClick={onClick}
      size="medium"
      type="button"
      variant="weak"
    >
      {children}
    </Button>
  );
}

export function DemoShell({ initialPath }: { initialPath: string }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [src] = useState(() => toDemoHref(initialPath));
  const [snapshot, setSnapshot] = useState<DemoSnapshot | null>(null);
  const [feedback, setFeedback] = useState<Extract<DemoAppMessage, { type: "feedback" }> | null>(null);
  const [selectedId, setSelectedId] = useState<EntryId>(() => getEntryIds(initialPath)[0] ?? "home");
  const [panelOpen, setPanelOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== iframeRef.current?.contentWindow) return;
      const message = readDemoAppMessage(event.data);
      if (!message) return;

      if (message.type === "feedback") {
        setFeedback(message);
        return;
      }

      setSnapshot(message.state);
      const candidates = getEntryIds(message.state.path);
      setSelectedId((current) => (candidates.includes(current) ? current : (candidates[0] ?? current)));
      const nextUrl = message.state.path === "/" ? "/demo" : `/demo?path=${encodeURIComponent(message.state.path)}`;
      if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
        window.history.replaceState(window.history.state, "", nextUrl);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const send = (command: DemoCommand) => {
    iframeRef.current?.contentWindow?.postMessage(toCommandMessage(command), window.location.origin);
  };

  const openEntry = (entry: Entry) => {
    setSelectedId(entry.id);
    setFeedback(null);
    send({ name: "navigate", path: entry.path });
  };

  const reset = () => {
    setResetOpen(false);
    clearDemoStorage();
    iframeRef.current?.contentWindow?.location.replace(DEMO_APP_PATH);
    window.history.replaceState(window.history.state, "", "/demo");
    setSelectedId("home");
    setSnapshot(null);
    setFeedback({ message: "체험 내용을 지우고 처음 상태로 돌아왔어요.", tone: "success", type: "feedback" });
  };

  const requestReset = () => {
    if (snapshot?.changed || (snapshot && isFormPath(snapshot.path))) setResetOpen(true);
    else reset();
  };

  const selected = ENTRIES.find((entry) => entry.id === selectedId) ?? ENTRIES[0];
  const ready = snapshot !== null;
  const homeParams = new URL(snapshot?.path ?? initialPath, "http://demo.invalid").searchParams;
  const anniversaryStyle = getAnniversaryCardStyle(homeParams.get(ANNIVERSARY_CARD_STYLE_PARAM));
  const selectHomeStyle = (key: string, value: string) => {
    const params = new URLSearchParams(homeParams);
    params.set(key, value);
    if (key === "tabStyle") params.set("homeStyle", "maps");
    send({ name: "navigate", path: "/?" + params.toString() });
  };

  return (
    <div className="min-h-dvh bg-muted/50 text-foreground">
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1280px] items-center gap-x-3 px-4 py-2">
          <h1 className="font-bold text-base tracking-[-0.02em]">뭐했지? · 체험하기</h1>
          <span className="rounded-md bg-primary px-2 py-0.5 font-semibold text-[11px] text-primary-foreground">
            체험용 데모
          </span>
          <a
            className={cn(
              "ml-auto inline-flex min-h-9 items-center gap-1 rounded-lg px-2 font-medium text-accent-text text-sm hover:bg-muted",
              FOCUS_RING,
            )}
            href="/"
          >
            실제 서비스로 이동
            <ArrowSquareOutIcon aria-hidden="true" className="size-4" />
          </a>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1280px] gap-4 px-4 py-4 lg:grid-cols-[minmax(220px,260px)_minmax(390px,430px)_minmax(220px,260px)] lg:justify-center lg:gap-6">
        <nav
          aria-label="체험할 기능"
          className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto"
        >
          <div className="flex min-w-0 flex-col gap-1.5">
            <h2 className="hidden px-3 font-semibold text-muted-foreground text-xs lg:block">체험할 기능</h2>
            <ul className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0">
              {ENTRIES.map((entry) => {
                const current = entry.id === selected.id;
                const Icon = entry.icon;
                return (
                  <li className="shrink-0" key={entry.id}>
                    <button
                      aria-current={current ? "true" : undefined}
                      className={cn(
                        "relative flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm disabled:opacity-50",
                        current ? "bg-primary/10 font-semibold text-accent-text" : "hover:bg-muted",
                        FOCUS_RING,
                      )}
                      disabled={!ready}
                      onClick={() => openEntry(entry)}
                      type="button"
                    >
                      <Icon aria-hidden="true" className="size-5 shrink-0" weight={current ? "fill" : "regular"} />
                      <span className="whitespace-nowrap">{entry.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
          <section aria-labelledby="demo-guide-title" className="rounded-xl border bg-background p-3">
            <h2 className="font-semibold text-xs" id="demo-guide-title">
              지금 볼 부분 · {selected.label}
            </h2>
            <p aria-live="polite" className="mt-1 text-muted-foreground text-sm leading-relaxed">
              {selected.guide}
            </p>
            {selected.id === "home" && (
              <>
                <h3 className="mt-3 font-semibold text-xs">탭 바 시안</h3>
                <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="탭 바 시안">
                  {Object.entries({ plain: "중앙 기본", soft: "중앙 음영", separate: "우측 분리" }).map(
                    ([value, label]) => (
                      <ChoiceButton
                        key={value}
                        disabled={!ready}
                        pressed={
                          homeParams.get("homeStyle") === "maps" && (homeParams.get("tabStyle") ?? "plain") === value
                        }
                        onClick={() => selectHomeStyle("tabStyle", value)}
                      >
                        {label}
                      </ChoiceButton>
                    ),
                  )}
                </div>
                <h3 className="mt-3 font-semibold text-xs">작성 버튼 · 함께 다녀온 곳</h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {Object.entries({
                    original: "현재",
                    maps: "A 하단 작성",
                    cards: "B 가로 카드",
                    bars: "C 기록 수",
                  }).map(([value, label]) => (
                    <ChoiceButton
                      key={value}
                      disabled={!ready}
                      pressed={(homeParams.get("homeStyle") ?? "original") === value}
                      onClick={() => selectHomeStyle("homeStyle", value)}
                    >
                      {label}
                    </ChoiceButton>
                  ))}
                </div>
                <h3 className="mt-3 font-semibold text-xs">기념일 카드</h3>
                <div aria-label="기념일 카드 시안" className="mt-3 flex flex-wrap gap-1.5" role="group">
                  {ANNIVERSARY_CARD_STYLES.map(({ label, value }) => (
                    <ChoiceButton
                      disabled={!ready}
                      key={value}
                      onClick={() => selectHomeStyle(ANNIVERSARY_CARD_STYLE_PARAM, value)}
                      pressed={anniversaryStyle === value}
                    >
                      {label}
                    </ChoiceButton>
                  ))}
                </div>
              </>
            )}
          </section>
        </nav>

        <section aria-label="실제로 조작하는 앱 화면" className="flex min-w-0 justify-center">
          <div className="flex aspect-[402/874] w-full max-w-[402px] flex-col overflow-hidden rounded-[3rem] border-[6px] border-zinc-900 bg-background shadow-lg ring-1 ring-zinc-500">
            <div
              aria-hidden="true"
              className="relative flex h-12 shrink-0 items-center px-6 pt-1 font-semibold text-xs tabular-nums"
            >
              <span>9:41</span>
              <span className="absolute top-2 left-1/2 h-7 w-25 -translate-x-1/2 rounded-full bg-black" />
              <span className="ml-auto flex h-3 w-5 items-center rounded-[4px] border border-current p-0.5">
                <span className="h-full w-full rounded-[2px] bg-current" />
              </span>
            </div>
            <iframe
              className="min-h-0 w-full flex-1 bg-background"
              ref={iframeRef}
              src={src}
              title="다이내믹 아일랜드가 있는 iPhone 프레임의 뭐했지 PWA"
            />
            <div aria-hidden="true" className="grid h-6 shrink-0 place-items-center">
              <span className="h-1 w-28 rounded-full bg-foreground" />
            </div>
          </div>
        </section>

        <aside
          aria-label="상황 바꾸기"
          className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto"
        >
          <button
            aria-controls="demo-controls"
            aria-expanded={panelOpen}
            className={cn(
              "flex min-h-11 items-center justify-between rounded-xl border bg-background px-3 font-semibold text-sm lg:hidden",
              FOCUS_RING,
            )}
            onClick={() => setPanelOpen((open) => !open)}
            type="button"
          >
            상황 바꾸기
            <CaretDownIcon
              aria-hidden="true"
              className={cn("size-4 transition-transform", panelOpen && "rotate-180")}
            />
          </button>

          <div className={cn("flex-col gap-3", panelOpen ? "flex" : "hidden lg:flex")} id="demo-controls">
            <h2 className="hidden font-semibold text-muted-foreground text-xs lg:block">상황 바꾸기</h2>

            {feedback ? (
              <p
                className={cn(
                  "rounded-xl px-3 py-2 text-sm leading-relaxed",
                  feedback.tone === "success" ? "bg-success/10 text-foreground" : "bg-destructive/10 text-foreground",
                )}
                role="status"
              >
                {feedback.message}
              </p>
            ) : (
              <p className="sr-only" role="status" />
            )}

            <section className="flex flex-col gap-2 rounded-xl border bg-background p-3">
              <SectionTitle>데이터</SectionTitle>
              <ActionButton onClick={() => send({ name: "addRecord" })}>예시 기록 추가</ActionButton>
              <ActionButton onClick={() => send({ name: "receiveNotification" })}>새 알림 받아보기</ActionButton>
            </section>

            <section className="flex flex-col gap-2 rounded-xl border bg-background p-3">
              <SectionTitle>사용자 전환</SectionTitle>
              <div className="flex flex-wrap gap-1.5">
                {snapshot?.members.map((member) => (
                  <ChoiceButton
                    key={member.id}
                    onClick={() => send({ memberId: member.id, name: "switchMember" })}
                    pressed={member.id === snapshot.currentMemberId}
                  >
                    {member.name}
                  </ChoiceButton>
                ))}
              </div>
            </section>

            <section className="flex flex-col gap-2 rounded-xl border bg-background p-3">
              <SectionTitle>앱 화면 모드</SectionTitle>
              <div className="flex flex-wrap gap-1.5">
                {THEME_OPTIONS.map(({ value }) => (
                  <ChoiceButton
                    disabled={!ready}
                    key={value}
                    onClick={() => send({ name: "setTheme", theme: value })}
                    pressed={snapshot?.theme === value}
                  >
                    {THEME_LABELS[value]}
                  </ChoiceButton>
                ))}
              </div>
            </section>

            <section className="flex flex-col gap-1.5 rounded-xl border bg-background p-3">
              <Button color="danger" fullWidth onClick={requestReset} size="medium" type="button" variant="weak">
                처음 상태로 되돌리기
              </Button>
              <p className="text-muted-foreground text-xs">체험 내용을 지우고 처음 상태로 돌아갑니다.</p>
            </section>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        cancelButton={<ConfirmDialogCancelButton onClick={() => setResetOpen(false)}>취소</ConfirmDialogCancelButton>}
        confirmButton={
          <Button color="danger" onClick={reset} variant="fill">
            되돌리기
          </Button>
        }
        description="추가한 기념일·기록·댓글·알림과 작성 중인 내용, 사용자·화면 모드를 모두 처음 샘플로 돌려요."
        onClose={() => setResetOpen(false)}
        open={resetOpen}
        title="체험 내용을 지울까요?"
      />
    </div>
  );
}
