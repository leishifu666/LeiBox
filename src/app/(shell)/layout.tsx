import { PageMain } from "@/components/common/page-main";
import { DocsSidebar } from "@/components/docs/docs-sidebar";
import { DocsOutline } from "@/components/docs/docs-outline";
import { Navbar } from "@/components/landing/navbar";

export default function ShellLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="docs-shell">
      <Navbar docs />
      <DocsSidebar />
      <PageMain persistent data-component-entry-state="idle">
        {children}
      </PageMain>
      <DocsOutline />
    </div>
  );
}
