import Link from "next/link";
import { Compass, LayoutDashboard, Search, Bookmark, CreditCard } from "lucide-react";

const links = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/search", label: "Search", icon: Search },
  { href: "/deals", label: "Best Deals", icon: Compass },
  { href: "/saved", label: "Saved", icon: Bookmark },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f4f7fb] text-slate-900">
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-[248px] border-r border-slate-200 bg-white px-5 py-6 lg:block">
        <Link href="/" className="flex items-center gap-3 px-2">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#102a43] text-lg font-bold text-white">P</div>
          <div>
            <div className="text-lg font-bold tracking-tight">PointPilot</div>
            <div className="text-xs text-slate-500">Rewards, optimized</div>
          </div>
        </Link>
        <nav className="mt-10 space-y-1">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-[#102a43]">
              <link.icon size={18} />
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="absolute bottom-6 left-5 right-5">
          <Link href="/profile" className="flex items-center gap-3 rounded-xl border border-slate-200 p-3">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-[#dcecff] text-[#2563eb]"><CreditCard size={17} /></div>
            <div className="min-w-0">
              <div className="truncate text-sm font-bold">Rabin S.</div>
              <div className="truncate text-xs text-slate-500">Sapphire Reserve</div>
            </div>
          </Link>
        </div>
      </aside>
      <main className="lg:pl-[248px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur lg:px-8">
          <Link href="/" className="flex items-center gap-2 font-bold lg:hidden">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#102a43] text-white">P</span>
            PointPilot
          </Link>
          <div className="hidden text-sm text-slate-500 lg:block">Welcome back, Rabin</div>
          <Link href="/profile" className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold">My cards</Link>
        </header>
        <div className="mx-auto max-w-[1440px] p-5 lg:p-8">{children}</div>
      </main>
      <nav className="fixed bottom-0 left-0 right-0 z-50 grid grid-cols-4 border-t border-slate-200 bg-white px-2 py-2 lg:hidden">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="flex flex-col items-center gap-1 py-1 text-[11px] font-semibold text-slate-500">
            <link.icon size={19} />
            {link.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
