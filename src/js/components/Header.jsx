import { useEffect, useRef, useState } from "react";
import { useAppState } from "../state.jsx";

const NAV_LINKS = [
  { id: "nav-search", sectionId: "search-section", href: "#search-section", label: "Home & Search" },
  { id: "nav-details", sectionId: "movie-details-section", href: "#movie-details-section", label: "Featured Details" },
  { id: "nav-community", sectionId: "community-section", href: "#community-section", label: "Community" },
  { id: "nav-favorites", sectionId: "favorites-section", href: "#favorites-section", label: "Favorites" },
];
const ACTIVE_NAV_CLASSES = "bg-amber-400/10 text-amber-400";
const SCROLL_SPY_OPTIONS = { root: null, rootMargin: "-25% 0px -65% 0px", threshold: 0 };
const CLICK_SCROLL_LOCK_MS = 650;

/**
 * Render the sticky header navigation with scroll-spy highlighting, auth reveal
 * links, and the live favorites counter with badge pop animation.
 * @param {{ onShowAuth: () => void }} props
 */
export default function Header({ onShowAuth }) {
  const { state, lastEvent } = useAppState();
  const [activeLinkId, setActiveLinkId] = useState("nav-search");
  const scrollLockRef = useRef(false);
  const lockTimerRef = useRef(null);
  const countBadgeRef = useRef(null);

  useEffect(() => {
    if (typeof IntersectionObserver !== "function") return undefined;

    const linkBySection = new Map();
    for (const link of NAV_LINKS) {
      const section = document.getElementById(link.sectionId);
      if (section) linkBySection.set(section, link);
    }

    const observer = new IntersectionObserver((entries) => {
      if (scrollLockRef.current) return;
      const hit = entries
        .filter((entry) => entry.isIntersecting && linkBySection.has(entry.target))
        .sort((a, b) => (b.intersectionRatio ?? 0) - (a.intersectionRatio ?? 0))[0];
      if (hit) setActiveLinkId(linkBySection.get(hit.target).id);
    }, SCROLL_SPY_OPTIONS);

    for (const section of linkBySection.keys()) observer.observe(section);
    return () => observer.disconnect?.();
  }, []);

  useEffect(() => {
    if (lastEvent?.type !== "favoritesChanged") return undefined;
    const badge = countBadgeRef.current;
    if (!badge) return undefined;
    badge.classList.remove("cinema-badge-pop");
    if (typeof requestAnimationFrame === "function") {
      const frameId = requestAnimationFrame(() => badge.classList.add("cinema-badge-pop"));
      return () => cancelAnimationFrame(frameId);
    }
    badge.classList.add("cinema-badge-pop");
    return undefined;
  }, [lastEvent]);

  useEffect(
    () => () => {
      if (lockTimerRef.current !== null) clearTimeout(lockTimerRef.current);
    },
    [],
  );

  const handleNavClick = (linkId) => {
    setActiveLinkId(linkId);
    scrollLockRef.current = true;
    if (lockTimerRef.current !== null) clearTimeout(lockTimerRef.current);
    lockTimerRef.current = setTimeout(() => {
      scrollLockRef.current = false;
      lockTimerRef.current = null;
    }, CLICK_SCROLL_LOCK_MS);
  };

  return (
    <header id="main-header" className="sticky top-0 z-40 border-b border-slate-800/80 bg-cinema-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4 lg:px-8">
        <a id="brand-logo" href="#search-section" className="group inline-flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none sm:gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-400 ring-1 ring-amber-400/30 transition-colors duration-150 group-hover:bg-amber-400 group-hover:text-slate-950 sm:h-10 sm:w-10">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="M7 4v16M17 4v16M2 8h5M2 12h20M2 16h5M17 8h5M17 16h5" />
            </svg>
          </span>
          <div className="min-w-0">
            <span className="block truncate text-base font-extrabold tracking-tight text-white sm:text-xl">Movie Explorer</span>
            <span className="hidden text-xs font-medium text-amber-400 sm:block">Film archive &amp; club</span>
          </div>
        </a>

        <nav aria-label="Main Navigation" className="order-3 flex w-full flex-wrap items-center justify-center gap-1 border-t border-slate-800/70 pt-2.5 sm:order-2 sm:w-auto sm:border-t-0 sm:pt-0 md:gap-2">
          {NAV_LINKS.map((link) => {
            const isActive = activeLinkId === link.id;
            return (
              <a
                key={link.id}
                id={link.id}
                href={link.href}
                aria-current={isActive ? "location" : undefined}
                className={`cinema-nav-link${isActive ? ` ${ACTIVE_NAV_CLASSES}` : ""}`}
                onClick={() => handleNavClick(link.id)}
              >
                {link.id === "nav-favorites" ? (
                  <span className="inline-flex items-center gap-2">
                    <span>{link.label}</span>
                    <span ref={countBadgeRef} id="nav-favorites-count" className="cinema-tabular rounded-full bg-amber-400/20 px-2 py-0.5 text-xs font-semibold text-amber-300">
                      {state.favoritesCount}
                    </span>
                  </span>
                ) : (
                  link.label
                )}
              </a>
            );
          })}
        </nav>

        <div className="order-2 flex shrink-0 items-center gap-2 sm:order-3 sm:gap-2.5">
          <a id="nav-signin-btn" href="#signin-card" className="rounded-xl border border-slate-700 bg-cinema-900 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-slate-200 transition-colors duration-150 hover:border-slate-500 hover:bg-slate-800 hover:text-white focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none sm:px-4 sm:py-2 sm:text-sm" onClick={onShowAuth}>
            Sign In
          </a>
          <a id="nav-register-btn" href="#register-card" className="cinema-btn-primary px-3 py-1.5 text-xs whitespace-nowrap sm:px-4 sm:py-2 sm:text-sm" onClick={onShowAuth}>
            Create Account
          </a>
        </div>
      </div>
    </header>
  );
}
