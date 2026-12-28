import { ViewTransition, type ComponentPropsWithoutRef } from "react";

// Only the docs shell keeps its main element mounted across route changes.
export function PageMain({ persistent, ...props }: ComponentPropsWithoutRef<"main"> & { persistent?: boolean }) {
  return (
    <ViewTransition name="leibox-page" update={persistent ? "auto" : "none"}>
      <main {...props} />
    </ViewTransition>
  );
}
