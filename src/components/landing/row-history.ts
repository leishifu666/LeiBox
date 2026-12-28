type RowVisit = {
  row: "showcase" | "gallery";
  href: string;
  width: number;
  offset: number;
  paused: boolean;
  keyboard: boolean;
};

// Keep the position with the originating browser entry, not a later visit to /.
export function readRowVisit(row: RowVisit["row"]): RowVisit | undefined {
  const visit = history.state?.leiBoxRow;
  return visit?.row === row ? visit : undefined;
}

export function rememberRow(
  element: HTMLElement, row: RowVisit["row"], offset: () => number,
) {
  const record = (event: MouseEvent) => {
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest("a[data-preview-card]") : null;
    const href = link?.getAttribute("href");
    if (!href) return;
    const visit: RowVisit = {
      row, href, width: element.clientWidth, offset: offset(),
      paused: element.hasAttribute("data-paused"), keyboard: event.detail === 0,
    };
    history.replaceState({ ...history.state, leiBoxRow: visit }, "");
  };
  // The native row listener runs before the router handles the link.
  element.addEventListener("click", record);
  return () => element.removeEventListener("click", record);
}
