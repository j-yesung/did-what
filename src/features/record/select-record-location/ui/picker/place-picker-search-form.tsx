"use client";

import type { ComponentProps } from "react";

export function PlacePickerSearchForm(props: ComponentProps<"form">) {
  return (
    <form
      {...props}
      role="search"
      className="relative z-10 flex min-w-0 shrink-0 items-center gap-2"
      onKeyDown={(event) => {
        if (
          event.key !== "Enter" ||
          !(event.target instanceof HTMLInputElement) ||
          event.nativeEvent.isComposing ||
          event.keyCode === 229
        ) {
          return;
        }

        event.preventDefault();
        event.currentTarget.requestSubmit();
      }}
    />
  );
}
