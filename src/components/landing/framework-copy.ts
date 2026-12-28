import { copyText } from "@/lib/copy-text";

type CopyState = "idle" | "pending" | "success" | "error";

export function bindFrameworkCopy(root: HTMLElement, t: (key: string) => string) {
  const button = root.querySelector<HTMLButtonElement>('[data-lb-action="copy-code"]')!;
  const message = document.createElement("span");
  message.setAttribute("role", "status");
  message.className = "framework-copy-status";
  root.querySelector(".lb-fw-content")!.append(message);

  const check = button.querySelector<HTMLElement>(".lb-swap-done")!;
  const labels = { idle: "Copy code", pending: "Copying…", success: "Copied", error: "Retry" };
  const feedback = (["pending", "success", "error"] as const).map(result => {
    const layer = document.createElement("span");
    layer.className = "framework-copy-feedback";
    layer.dataset.result = result;
    layer.setAttribute("aria-hidden", "true");
    if (result === "success") layer.append(check);
    const text = document.createElement("span");
    layer.append(text);
    button.append(layer);
    return { layer, result, text };
  });
  let state: CopyState = "idle";
  let source = "";
  let request = 0;
  let busy = false;
  let timer: number | undefined;
  let stroke: Animation | undefined;

  function drawCheck(show: boolean) {
    stroke?.cancel();
    // The panel inserts its SVG after binding. Its path starts at the long tip.
    const path = check.querySelector("path");
    if (!path || root.dataset.reducedMotion === "true") return;
    path.setAttribute("pathLength", "1");
    stroke = path.animate(
      { strokeDashoffset: show ? [-1, 0] : [0, -1] },
      { duration: show ? 260 : 155, delay: show ? 60 : 0, easing: "cubic-bezier(.4, 0, .2, 1)", fill: "backwards" },
    );
  }

  function render(next: CopyState) {
    state = next;
    button.dataset.copyState = state;
    button.disabled = !source.trim();
    const label = t(labels[state]);
    button.setAttribute("aria-label", label);
    for (const item of feedback) {
      item.text.textContent = t(labels[item.result]);
      item.layer.toggleAttribute("data-visible", state === item.result);
    }
    const error = state === "error";
    message.classList.toggle("sr-only", !error && !button.disabled);
    message.textContent = button.disabled ? t("No code available.") : error
      ? t("Copy failed. Select the code to copy manually.") : state === "idle" ? "" : label;
  }

  function reset() {
    // A clipboard promise can settle after switching away and back to the same tab.
    request++;
    window.clearTimeout(timer);
    stroke?.cancel();
    busy = false;
    button.removeAttribute("aria-busy");
    button.removeAttribute("aria-disabled");
  }

  async function copy() {
    if (busy || button.disabled) return;
    const id = ++request;
    busy = true;
    window.clearTimeout(timer);
    button.setAttribute("aria-busy", "true");
    button.setAttribute("aria-disabled", "true");
    timer = window.setTimeout(() => render("pending"), 200);
    let result: CopyState = "success";
    try {
      await copyText(source);
    } catch {
      result = "error";
    }
    if (id !== request) return;
    reset();
    render(result);
    if (result === "success") {
      drawCheck(true);
      timer = window.setTimeout(() => {
        drawCheck(false);
        render("idle");
      }, 1600);
    }
  }

  button.addEventListener("click", copy);
  return {
    setSource(code: string) {
      if (code === source && button.dataset.copyState) return;
      reset();
      source = code;
      render("idle");
    },
    refresh() { render(state); },
    destroy() {
      reset();
      button.removeEventListener("click", copy);
      button.insertBefore(check, button.querySelector("[data-lb-label]"));
      for (const { layer } of feedback) layer.remove();
      message.remove();
      delete button.dataset.copyState;
      button.removeAttribute("aria-label");
      button.disabled = false;
    },
  };
}
