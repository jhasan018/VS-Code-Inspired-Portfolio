"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import toast from "react-hot-toast";
import { CONTACT, SITE } from "./site";
import { Selection } from "./Selection";

function LiveDhakaClock() {
  const [time, setTime] = useState<string>("--:--:--");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone: CONTACT.zone,
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{time}</span>;
}

export default function CrewShell({ children }: { children: React.ReactNode }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [pillOn, setPillOn] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: 0 });
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => {
      if (isHome) {
        setPillOn(el.scrollTop > innerHeight * 0.78);
      } else {
        setPillOn(false);
      }
      ScrollTrigger.update();
    };
    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [isHome]);

  // Smooth in-page hash scrolling inside the theme scroll container
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const go = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>(
        'a[href^="#"]'
      );
      const id = a?.getAttribute("href");
      if (!a || !id) return;
      if (id === "#") {
        e.preventDefault();
        el.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      const t = el.querySelector<HTMLElement>(id);
      if (!t) return;
      e.preventDefault();
      const top =
        t.getBoundingClientRect().top -
        el.getBoundingClientRect().top +
        el.scrollTop -
        20;
      el.scrollTo({ top, behavior: "smooth" });
    };
    el.addEventListener("click", go);
    return () => el.removeEventListener("click", go);
  }, []);

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  const copyEmail = () => {
    navigator.clipboard?.writeText(CONTACT.email);
    setCopied(true);
    toast.success("Email copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const scrollToTop = () => {
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="crew-theme" ref={scrollRef}>
      {/* Shared Top Toolbar on all inner pages (on Home it sits inside the Hero artboard) */}
      {!isHome && (
        <header className="nav crew-shared-nav">
          <Link className="logo" href="/" data-label="Logo">
            {SITE.logo}
          </Link>
          <span className="file" data-label="File">
            {SITE.file} · {pathname === "/" ? "index" : pathname.slice(1)}
          </span>
          <nav
            className="links"
            aria-label="Primary navigation"
            data-label="Menu"
          >
            {SITE.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={isActive(item.href) ? "is-active" : ""}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Link className="talk" href="/contact" data-label="Button">
            {SITE.talk} <span aria-hidden="true">↗</span>
          </Link>
          <button
            type="button"
            className="crew-menu-btn"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? "✕" : "☰"}
          </button>
        </header>
      )}

      {/* Floating Pill Nav (appears after scrolling past the hero / header) */}
      <nav
        className={`pill-nav${pillOn ? " on" : ""}`}
        aria-label="Floating navigation"
        aria-hidden={!pillOn}
      >
        <Link className="pn-logo" href="/" tabIndex={pillOn ? 0 : -1}>
          {SITE.logo}
        </Link>
        {SITE.nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            tabIndex={pillOn ? 0 : -1}
            className={isActive(item.href) ? "is-active" : ""}
          >
            {item.label}
          </Link>
        ))}
        <Link className="pn-talk" href="/contact" tabIndex={pillOn ? 0 : -1}>
          {SITE.talk} ↗
        </Link>
        <button
          type="button"
          className="crew-pill-menu-btn"
          aria-label="Open navigation menu"
          tabIndex={pillOn ? 0 : -1}
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? "✕" : "Menu"}
        </button>
      </nav>

      {/* Mobile Drawer Menu (shared across all pages) */}
      {mobileOpen && (
        <div
          className="crew-mobile-drawer"
          role="dialog"
          aria-label="Mobile menu"
        >
          <div className="crew-mobile-head">
            <Link
              className="logo"
              href="/"
              onClick={() => setMobileOpen(false)}
            >
              {SITE.logo}
            </Link>
            <button
              type="button"
              className="crew-menu-close"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
            >
              Close ✕
            </button>
          </div>
          <ul className="crew-mobile-links">
            {SITE.nav.map((item, i) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={isActive(item.href) ? "is-active" : ""}
                  onClick={() => setMobileOpen(false)}
                >
                  <span className="cm-n">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="cm-l">{item.label}</span>
                  <span aria-hidden="true">↗</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="crew-mobile-foot">
            <span className="avail">
              <i />
              {SITE.available}
            </span>
            <p className="ct-time">
              <i aria-hidden="true" />
              Dhaka · <LiveDhakaClock />
            </p>
          </div>
        </div>
      )}

      <main>{children}</main>

      {/* ════════════════════════════════════════════════════════════════
          Redesigned Shared Footer — Blueprint Artboard Inspector Dock
         ════════════════════════════════════════════════════════════════ */}
      <footer className="crew-footer" id="footer-contact">
        {/* Top Artboard CTA Frame */}
        <div className="cf-board">
          <div className="bg-grid" aria-hidden="true" />

          <div className="cf-cta-grid">
            <div className="cf-cta-copy">
              <div className="cf-eyebrow">
                <span className="avail" data-label="Status · Live">
                  <i />
                  Available for select projects
                </span>
                <span className="mono-label">Frame · Footer_CTA (1440×420)</span>
              </div>

              <h2 className="cf-headline" data-label="H2 · Call to Action">
                <span className="cf-h1">HAVE A PRODUCT </span>
                <span className="cf-h2">THAT NEEDS SHIPPING?</span>
              </h2>

              <p className="cf-sub" data-label="Text · Pitch">
                I partner with teams to design and engineer fast, animated, and
                scalable web applications with React, Next.js, GSAP, and
                Laravel — from technical architecture through production launch.
              </p>

              <div className="cf-actions" data-label="Actions · Footer">
                <Link className="btn" href="/contact">
                  Start a project brief <span aria-hidden="true">→</span>
                </Link>
                <button
                  type="button"
                  className="ct-copy"
                  onClick={copyEmail}
                >
                  {copied ? "Copied email ✓" : `Copy ${CONTACT.email}`}
                </button>
              </div>
            </div>

            {/* Right: Inspector Identity Card with Portrait */}
            <div className="cf-id-card" data-label="Card · Developer Identity">
              <div className="cf-id-head">
                <span>Inspector · Identity</span>
                <span>100%</span>
              </div>
              <div className="cf-id-body">
                <div className="cf-id-photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={SITE.footerPhoto}
                    alt="Jahid Hasan"
                    loading="lazy"
                  />
                </div>
                <div className="cf-id-meta">
                  <strong>Jahid Hasan</strong>
                  <span>Interactive Web Developer</span>
                  <small>Dcastalia Limited · Dhaka, BD</small>
                  <div className="cf-id-coords">
                    <span>X 23.81°N</span>
                    <span>Y 90.41°E</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Middle 4-Column Architectural Index */}
        <div className="cf-columns">
          <div className="cf-col" data-label="Column · Sitemap">
            <p className="cf-col-title">01 / Sitemap</p>
            <ul>
              {SITE.nav.map((item, i) => (
                <li key={item.href}>
                  <Link href={item.href}>
                    <i>{String(i + 1).padStart(2, "0")}</i>
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="cf-col" data-label="Column · Capabilities">
            <p className="cf-col-title">02 / Core Stack</p>
            <ul>
              <li>
                <Link href="/skills">
                  <i>FE</i>
                  <span>React · Next.js · TypeScript</span>
                </Link>
              </li>
              <li>
                <Link href="/skills">
                  <i>FX</i>
                  <span>GSAP · Three.js · Framer</span>
                </Link>
              </li>
              <li>
                <Link href="/skills">
                  <i>BE</i>
                  <span>PHP · Laravel · Yii2 · Node</span>
                </Link>
              </li>
              <li>
                <Link href="/skills">
                  <i>DB</i>
                  <span>MySQL · PostgreSQL · Supabase</span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="cf-col" data-label="Column · Direct Channels">
            <p className="cf-col-title">03 / Direct Channels</p>
            <ul>
              <li>
                <a
                  href={CONTACT.github}
                  target="_blank"
                  rel="noreferrer"
                >
                  <i>GH</i>
                  <span>GitHub / jhasan018 ↗</span>
                </a>
              </li>
              <li>
                <a
                  href={CONTACT.linkedin}
                  target="_blank"
                  rel="noreferrer"
                >
                  <i>LI</i>
                  <span>LinkedIn / jhasan14152 ↗</span>
                </a>
              </li>
              <li>
                <a href={`mailto:${CONTACT.email}`}>
                  <i>EM</i>
                  <span>{CONTACT.email}</span>
                </a>
              </li>
              <li>
                <Link href="/contact">
                  <i>BR</i>
                  <span>Submit Project Brief ↗</span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="cf-col" data-label="Column · Telemetry">
            <p className="cf-col-title">04 / Telemetry</p>
            <div className="cf-telemetry">
              <div className="cf-tel-row">
                <span>Local Time</span>
                <b>
                  Dhaka · <LiveDhakaClock />
                </b>
              </div>
              <div className="cf-tel-row">
                <span>Base Location</span>
                <b>Mirpur, Dhaka 1216, BD</b>
              </div>
              <div className="cf-tel-row">
                <span>Theme Engine</span>
                <b>CREW · 24 Agents Active</b>
              </div>
              <button
                type="button"
                className="cf-top-btn"
                onClick={scrollToTop}
              >
                Back to top ↑
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Design-Tool Status Bar */}
        <div className="cf-statusbar" data-label="Footer · Statusbar">
          <span>© {new Date().getFullYear()} Jahid Hasan. All rights reserved.</span>
          <span className="cf-sb-mid">
            {SITE.file} · UTF-8 · 60fps
          </span>
          <span>Designed &amp; Engineered by Jahid Hasan</span>
        </div>
      </footer>

      <Selection scrollRoot={scrollRef} />
      <div className="status sec-status" aria-live="polite">
        <i />
        <span className="st-text" />
        <span className="st-bar">
          <b />
        </span>
      </div>
    </div>
  );
}
