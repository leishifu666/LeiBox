import { DocsSidebar } from "@/components/docs/docs-sidebar";
import { ContactCard } from "@/components/common/contact-card";
import { Navbar } from "@/components/landing/navbar";

export default function ShellLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="docs-shell">
      <Navbar docs />
      <DocsSidebar />
      <main data-component-entry-state="idle">
        {children}

        <div
          id="contact"
          className="mx-auto mt-24 w-full max-w-3xl border-t border-border/60 pt-10 pb-4 xl:hidden"
        >
          <ContactCard />
        </div>
      </main>
    </div>
  );
}
