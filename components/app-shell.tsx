"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Film, FolderCheck, LayoutDashboard, Library, ListChecks, Settings2 } from "lucide-react";
import type { ReactNode } from "react";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/prompts", label: "Prompt Library", icon: Library },
  { href: "/gallery", label: "Gallery", icon: Film },
  { href: "/settings/providers", label: "Provider Settings", icon: Settings2 },
  { href: "/settings/preflight", label: "Preflight", icon: ListChecks }
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="app-frame">
      <aside className="sidebar">
        <Link className="brand" href="/">
          <span className="brand-icon">
            <FolderCheck size={20} aria-hidden="true" />
          </span>
          <span>
            <strong>Video Agent</strong>
            <small>Command Center</small>
          </span>
        </Link>
        <nav aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

            return (
              <Link className={active ? "nav-link active" : "nav-link"} href={item.href} key={item.href}>
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-note">
          <span>Mock Mode</span>
          <p>No paid video providers are connected.</p>
        </div>
      </aside>
      <main className="workspace">{children}</main>
    </div>
  );
}
