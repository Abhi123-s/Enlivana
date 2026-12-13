"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { useCart, cartCount } from "@/store/cart";
import { errorMessage } from "@/lib/api";
import { useWishlist } from "@/store/wishlist";
import { useAuth } from "@/store/auth";
import { useUI } from "@/store/ui";
import { useHydrated } from "@/lib/useHydrated";

const links = [
  // { label: "Shop", href: "/collections" },
  { label: "Collections", href: "/collections" },
  // { label: "Artists", href: "/#artists" },
  // { label: "Art Advisory", href: "/#advisory" },
  { label: "About", href: "/#about" },
];

const paths = {
  bag: "M5 8h14l-1 12H6L5 8zm4 0V6a3 3 0 016 0v2",
  heart: "M12 21s-7.5-4.6-9.5-9.2C1.3 8.6 3 5.5 6.2 5.5c2 0 3.3 1.1 3.8 2 .5-.9 1.8-2 3.8-2 3.2 0 4.9 3.1 3.7 6.3C19.5 16.4 12 21 12 21z",
  user: "M12 12a4 4 0 100-8 4 4 0 000 8zm-8 8c0-4 3.6-6 8-6s8 2 8 6",
};

function Svg({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

export function Header() {
  const hydrated = useHydrated();
  const router = useRouter();
  const count = useCart((s) => cartCount(s.cart));
  const openCart = useCart((s) => s.openDrawer);
  const wishCount = useWishlist((s) => s.handles.length);
  const { user, logout } = useAuth();
  const { menuOpen, setMenu, notify } = useUI();
  const [acct, setAcct] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const acctRef = useRef<HTMLDivElement>(null);
  const lastY = useRef(0);

  // Hover only exists on a mouse. A touch screen "hovers" at the moment of a tap, which used to open
  // the account menu and the tap's click then closed it again.
  const canHover = () => typeof window !== "undefined" && window.matchMedia("(hover: hover)").matches;

  // Close the account menu on a click elsewhere or Esc
  useEffect(() => {
    if (!acct) return;
    const onPress = (e: MouseEvent) => {
      if (acctRef.current && !acctRef.current.contains(e.target as Node)) setAcct(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAcct(false);
    };
    document.addEventListener("mousedown", onPress);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPress);
      document.removeEventListener("keydown", onKey);
    };
  }, [acct]);

  const signOut = () => {
    setAcct(false);
    setMenu(false);
    logout().then(
      (loginPage) => {
        notify("Signed out");
        router.replace(loginPage);
      },
      (e) => notify(errorMessage(e), "error"),
    );
  };

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > lastY.current && y > 220);
      lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const mounted = useRef(false);

  useGSAP(
    () => {
      if (!drawerRef.current) return;
      const to = { xPercent: menuOpen ? 0 : -100, autoAlpha: menuOpen ? 1 : 0 };
      if (!mounted.current) {
        gsap.set(drawerRef.current, to);
        mounted.current = true;
      } else {
        gsap.to(drawerRef.current, { ...to, duration: 0.45, ease: "power3.out" });
      }
      document.body.style.overflow = menuOpen ? "hidden" : "";
    },
    { dependencies: [menuOpen] },
  );

  return (
    <header className={`sticky top-0 z-40 bg-white text-ink transition-transform duration-300 ${hidden ? "-translate-y-full" : ""} ${scrolled ? "shadow-[0_1px_0_#e7e2da]" : ""}`}>
      <div className="border-b border-line">
        <div className="grid h-12 w-full grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 sm:px-6 md:h-[52px]">
          <div className="flex items-center">
            <button className="-ml-1.5 p-1.5 hover:text-plum" aria-label="Open menu" onMouseEnter={() => setMenu(true)} onClick={() => setMenu(true)}>
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M4 7h16M4 12h16M4 17h10" />
              </svg>
            </button>
          </div>

          <Link href="/" className="font-display text-center text-xl tracking-[0.28em] text-plum-deep sm:text-xl md:text-2xl" aria-label="Enlivana home">
            ENLIVANA
          </Link>

          <div className="flex items-center justify-end gap-0.5 sm:gap-3">
            <div ref={acctRef} className="relative" onMouseLeave={() => canHover() && setAcct(false)}>
              <button
                aria-label="Account"
                aria-expanded={acct}
                className="p-1.5 hover:text-plum"
                onClick={() => setAcct((v) => (canHover() ? true : !v))}
                onMouseEnter={() => canHover() && setAcct(true)}
              >
                <Svg d={paths.user} />
              </button>
              {acct && (
                <div className="absolute right-0 top-full z-50 w-56 border border-line bg-white py-2 text-ink shadow-xl">
                  {hydrated && user ? (
                    <>
                      <p className="px-4 pb-2 pt-1 text-xs text-muted">
                        Signed in as <span className="font-semibold capitalize text-ink">{user.name}</span>
                      </p>
                      {user.role === "admin" && (
                        <Link href="/admin" className="menu-item font-semibold text-plum" onClick={() => setAcct(false)}>
                          Admin console
                        </Link>
                      )}
                      {user.role === "seller" && (
                        <Link href="/seller" className="menu-item font-semibold text-plum" onClick={() => setAcct(false)}>
                          Seller portal
                        </Link>
                      )}
                      <Link href="/account" className="menu-item" onClick={() => setAcct(false)}>My account</Link>
                      <Link href="/orders" className="menu-item" onClick={() => setAcct(false)}>My orders</Link>
                      <Link href="/collections?wishlist=1" className="menu-item" onClick={() => setAcct(false)}>My wishlist ({wishCount})</Link>
                      <button className="menu-item w-full text-left" onClick={signOut}>
                        Sign out
                      </button>
                    </>
                  ) : (
                    <>
                      <Link href="/login" className="menu-item" onClick={() => setAcct(false)}>Sign in</Link>
                      <Link href="/login?mode=register" className="menu-item" onClick={() => setAcct(false)}>Create account</Link>
                    </>
                  )}
                </div>
              )}
            </div>
            <Link href="/collections?wishlist=1" aria-label="Wishlist" className="relative hidden p-1.5 hover:text-plum sm:block">
              <Svg d={paths.heart} />
              {hydrated && wishCount > 0 && <span className="badge-dot">{wishCount}</span>}
            </Link>
            <button aria-label="Open cart" onClick={openCart} className="relative p-1.5 hover:text-plum">
              <Svg d={paths.bag} />
              {hydrated && count > 0 && <span className="badge-dot">{count}</span>}
            </button>
          </div>
        </div>
      </div>

      {/* menu drawer */}
      <div className={`fixed inset-0 z-50 bg-ink/40 transition-opacity ${menuOpen ? "opacity-100" : "pointer-events-none opacity-0"}`} onClick={() => setMenu(false)} />
      <div ref={drawerRef} className="invisible fixed inset-y-0 left-0 z-50 flex w-[300px] max-w-[86vw] flex-col bg-white text-ink" aria-hidden={!menuOpen} onMouseLeave={() => setMenu(false)}>
        <div className="flex h-16 items-center justify-between border-b border-line px-5">
          <span className="font-display text-xl tracking-[0.25em] text-plum-deep">ENLIVANA</span>
          <button aria-label="Close menu" onClick={() => setMenu(false)} className="text-2xl leading-none">×</button>
        </div>
        <ul className="flex-1 overflow-y-auto px-5">
          {links.map((l) => (
            <li key={l.label} className="border-b border-line">
              <Link
                href={l.href}
                onClick={() => { setActive(l.label); setMenu(false); }}
                className={`-mx-5 block px-5 py-4 text-sm font-medium uppercase tracking-[0.18em] transition-colors hover:bg-plum/5 ${active === l.label ? "border-l-2 border-plum bg-plum/10 text-plum-deep" : ""}`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="border-t border-line p-5 text-sm">
          {hydrated && user ? (
            <>
              <p className="mb-3 font-medium capitalize text-plum">Hi, {user.name}</p>
              <div className="flex flex-col items-start gap-3">
                {user.role === "admin" && <Link href="/admin" onClick={() => setMenu(false)} className="font-semibold text-plum">Admin console</Link>}
                {user.role === "seller" && <Link href="/seller" onClick={() => setMenu(false)} className="font-semibold text-plum">Seller portal</Link>}
                <Link href="/account" onClick={() => setMenu(false)}>My account</Link>
                <Link href="/orders" onClick={() => setMenu(false)}>My orders</Link>
                <button className="text-left" onClick={signOut}>Sign out</button>
              </div>
            </>
          ) : (
            <Link href="/login" onClick={() => setMenu(false)} className="font-medium text-plum">Sign in</Link>
          )}
        </div>
      </div>
    </header>
  );
}

