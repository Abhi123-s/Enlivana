"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/store/auth";
import { errorMessage } from "@/lib/api";
import { useUI } from "@/store/ui";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Avatar } from "@/components/ui/Kit";

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  badge?: number;
}
export interface NavGroup {
  title: string;
  items: NavItem[];
}

interface ShellProps {
  title: string;
  nav: NavGroup[];
  children: React.ReactNode;
}

/** Sidebar/topbar frame for the admin console. This guard is for convenience; the API checks the role itself. */
export function DashboardShell({ title, nav, children }: ShellProps) {
  const { user, ready, signedOutTo, logout } = useAuth();
  const notify = useUI((s) => s.notify);
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (ready && user?.role !== "admin") router.replace(signedOutTo ?? `/admin/login?next=${encodeURIComponent(pathname)}`);
  }, [ready, user, signedOutTo, router, pathname]);

  if (!ready || user?.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf8f5]">
        <p className="eyebrow animate-pulse">Loading {title.toLowerCase()}…</p>
      </div>
    );
  }

  const base = "/admin";
  const isActive = (href: string) => (href === base ? pathname === base : pathname === href || pathname.startsWith(href + "/"));
  const current = nav.flatMap((g) => g.items).find((i) => isActive(i.href));

  const sidebar = (
    <div className="flex h-full flex-col bg-plum-deep text-white">
      <Link href={base} className="block px-6 pb-5 pt-6">
        <span className="block text-[17px] font-semibold tracking-[0.28em]">ENLIVANA</span>
        <span className="mt-1 block text-[10px] uppercase tracking-[0.3em] text-gold">{title}</span>
      </Link>
      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        {nav.map((g) => (
          <div key={g.title} className="mt-4">
            <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/40">{g.title}</p>
            {g.items.map((it) => (
              <Link
                key={it.href}
                href={it.href}
                aria-current={isActive(it.href) ? "page" : undefined}
                className={`relative flex items-center gap-3 px-3 py-2.5 text-[13.5px] transition ${isActive(it.href) ? "bg-white/12 font-medium text-white before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:bg-gold" : "text-white/70 hover:bg-white/8 hover:text-white"}`}
              >
                <Icon name={it.icon} size={17} />
                <span className="flex-1">{it.label}</span>
                {it.badge ? <span className="bg-gold px-1.5 text-[10px] font-bold text-plum-deep">{it.badge}</span> : null}
              </Link>
            ))}
          </div>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <Link href="/collections" className="flex items-center gap-3 px-3 py-2.5 text-[13px] text-white/70 hover:text-white">
          <Icon name="external" size={16} /> View storefront
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85%]">{sidebar}</aside>
        </div>
      )}

      <div className="min-w-0 overflow-x-clip lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white/90 px-4 backdrop-blur sm:px-6">
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="p-2 hover:bg-sand lg:hidden"><Icon name="menu" /></button>
          <p className="font-display text-xl">{current?.label ?? title}</p>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <div className="relative">
              <button onClick={() => setProfile((p) => !p)} className="flex items-center gap-2 py-1 pl-2 hover:bg-sand/60" aria-haspopup="menu" aria-expanded={profile}>
                <span className="hidden text-right sm:block">
                  <span className="block text-[13px] font-medium leading-tight">{user.name}</span>
                  <span className="block text-[10px] uppercase tracking-widest text-muted">{user.role}</span>
                </span>
                <Avatar name={user.name} />
              </button>
              {profile && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setProfile(false)} />
                  <div className="absolute right-0 top-full z-50 mt-1 w-52 border border-line bg-white py-2 shadow-xl">
                    <Link href="/account" className="menu-item" onClick={() => setProfile(false)}>My account</Link>
                    <Link href="/collections" className="menu-item" onClick={() => setProfile(false)}>View storefront</Link>
                    <button className="menu-item w-full text-left" onClick={() => logout().then((loginPage) => { notify("Signed out"); router.replace(loginPage); },(e) => notify(errorMessage(e), "error"))}>Sign out</button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>
        <main className="w-full min-w-0 px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-[34px] leading-tight sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}
