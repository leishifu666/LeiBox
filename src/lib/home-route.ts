/** The local design preview uses the same scroll and card transitions as home. */
export function isHomeRoute(pathname: string | undefined) {
  return pathname === "/" || (process.env.NODE_ENV === "development" && pathname === "/causal-preview");
}
