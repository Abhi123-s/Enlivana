"use client";
import Link from "next/link";
import { useApi } from "@/lib/useApi";
import type { ArtForm } from "@/lib/types";

export function Footer() {
  const { data: artForms } = useApi<ArtForm[]>("/art-forms");
  return (
    <footer className="mt-12 border-t border-ink bg-white">
      <div className="grid w-full grid-cols-2 gap-x-6 gap-y-8 px-4 py-10 sm:px-6 md:grid-cols-[1.6fr_1fr_1fr] md:gap-x-10 md:py-12 lg:px-8">
        <div className="col-span-2 md:col-span-1">
          <p className="font-display text-2xl tracking-[0.28em] text-plum-deep">ENLIVANA</p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            Handmade Indian art, bought directly from the artists who make it. Every piece ships with a certificate of authenticity.
          </p>
          <form className="mt-6 flex max-w-xs border border-ink/30 focus-within:border-plum" onSubmit={(e) => e.preventDefault()}>
            <input type="email" required placeholder="Your email" className="w-full bg-transparent px-3 py-2.5 text-sm outline-none" aria-label="Email for newsletter" />
            <button className="bg-plum-deep px-4 text-xs font-semibold uppercase tracking-widest text-white">Join</button>
          </form>
        </div>
        <FooterCol title="Artforms" items={(artForms ?? []).slice(0, 6).map((a) => ({ label: a.name, href: `/collections?artForm=${a.slug}` }))} />
        <FooterCol
          title="Help"
          items={[
            { label: "Shipping & delivery", href: "/" },
            { label: "Returns & damage", href: "/" },
            { label: "Authenticity", href: "/" },
            { label: "Contact us", href: "/" },
          ]}
        />
      </div>
      <div className="border-t border-line">
        <div className="flex w-full flex-col items-center justify-between gap-2 px-4 py-4 pb-20 text-xs text-muted sm:flex-row sm:px-6 lg:px-8 lg:pb-4">
          <p>© {new Date().getFullYear()} Enlivana.</p>
          <p className="tracking-wider">UPI · CARDS · NETBANKING</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, items }: { title: string; items: { label: string; href: string }[] }) {
  return (
    <div>
      <p className="eyebrow mb-4 border-b border-line pb-2">{title}</p>
      <ul className="space-y-2.5">
        {items.map((i) => (
          <li key={i.label}>
            <Link href={i.href} className="text-sm text-ink/80 hover:text-plum">{i.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
