import type { Metadata } from "next";
import { notFound } from "next/navigation";

import Home from "../page";

export const metadata: Metadata = {
  title: "首页预览",
  robots: { index: false, follow: false },
};

export default function CausalPreview() {
  if (process.env.NODE_ENV !== "development") notFound();

  return <Home />;
}
