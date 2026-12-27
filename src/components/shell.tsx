"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Bot,
  Calculator,
  Car,
  ChartNoAxesCombined,
  GitCompare,
  LayoutGrid,
  Link2,
  LogOut,
  Search,
  Settings,
  ShoppingBag,
  Star,
  Users,
} from "lucide-react";
import { brand } from "@/lib/brand";
import { useStore } from "@/lib/store";
import { useEffect } from "react";

const nav = [
  { href: "/desk", label: "Command", icon: LayoutGrid },
  { href: "/desk/search", label: "Search", icon: Search },
  { href: "/desk/agents", label: "Agents", icon: Bot },
  { href: "/desk/watchlist", label: "Watchlist", icon: Star },
  { href: "/desk/compare", label: "Compare", icon: GitCompare },
  { href: "/desk/calculator", label: "Max bid", icon: Calculator },
  { href: "/desk/purchases", label: "Purchases", icon: ShoppingBag },
  { href: "/desk/inventory", label: "Dealer", icon: Car },
  { href: "/desk/connections", label: "Connections", icon: Link2 },
  { href: "/desk/analytics", label: "Analytics", icon: ChartNoAxesCombined },
  { href: "/desk/assistant", label: "Assistant", icon: Bot },
  { href: "/desk/alerts", label: "Alerts", icon: Bell },
  { href: "/desk/team", label: "Team", icon: Users },
  { href: "/desk/plans", label: "Plans", icon: Settings },
];

export function DeskShell({ children }: { children: React.ReactNode }) {
  const { ready, user, workspace, logout } = useStore();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (ready && !user) router.replace("/login");
  }, [ready, user, router]);

  if (!ready || !user || !workspace) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-[#9aa3b2]">
        Loading the trading desk…
      </div>
    );
  }

  const unread = workspace.notifications.filter((item) => !item.read).length;

  return (
    <div className="min-h-screen bg-[#07080a] text-[#eef1f6]">
      <div className="border-b border-[#2a2f3a] bg-[#0c0e13] px-4 py-2 text-center text-xs text-[#b7e0c4]">
        DEMO environment · sample listings, DEMO marketplace connections, simulated bids · no live marketplace credentials
      </div>
      <div className="mx-auto flex max-w-[1600px]">
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-[#2a2f3a] bg-[#0b0d12] p-4 lg:flex">
          <Link href="/desk" className="mb-6">
            <div className="text-lg font-semibold tracking-tight">{brand.name}</div>
            <div className="text-xs text-[#9aa3b2]">{brand.tagline}</div>
          </Link>
          <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
            {nav.map((item) => {
              const active = pathname === item.href || (item.href !== "/desk" && pathname.startsWith(item.href));
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm ${active ? "bg-[#16241c] text-[#3dd68c]" : "text-[#c5ccd8] hover:bg-white/5"}`}
                >
                  <Icon size={16} />
                  {item.label}
                  {item.href === "/desk/alerts" && unread ? (
                    <span className="ml-auto rounded-full bg-[#3dd68c] px-1.5 text-[10px] text-[#062214]">{unread}</span>
                  ) : null}
                  {item.href === "/desk/compare" && workspace.compareIds.length ? (
                    <span className="ml-auto rounded-full bg-[#3dd68c] px-1.5 text-[10px] text-[#062214]">{workspace.compareIds.length}</span>
                  ) : null}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 border-t border-[#2a2f3a] pt-4 text-xs text-[#9aa3b2]">
            <div className="text-sm text-[#eef1f6]">{user.name}</div>
            <div>{user.email}</div>
            <div className="mt-1 uppercase tracking-wide">{workspace.plan} · {user.role}</div>
            <button className="mt-3 flex items-center gap-2 text-[#c5ccd8]" onClick={() => { void logout().then(() => router.push("/")); }}>
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </aside>
        <div className="min-w-0 flex-1">
          <header className="flex items-center justify-between border-b border-[#2a2f3a] px-4 py-3 lg:hidden">
            <Link href="/desk" className="font-semibold">{brand.name}</Link>
            <Link href="/desk/alerts" className="text-sm text-[#3dd68c]">{unread} {unread === 1 ? "alert" : "alerts"}</Link>
          </header>
          <div className="flex gap-2 overflow-x-auto border-b border-[#2a2f3a] px-3 py-2 lg:hidden">
            {nav.map((item) => (
              <Link key={item.href} href={item.href} className="whitespace-nowrap rounded-full border border-[#2a2f3a] px-3 py-1 text-xs">
                {item.label}
              </Link>
            ))}
          </div>
          <main className="p-4 md:p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
