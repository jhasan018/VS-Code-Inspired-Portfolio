"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { SITE } from "./site";
import { buildScene, prepare } from "./build";
import { T } from "./T";
import type { About, Profile } from "@/lib/types";

/** a long name shrinks to fit its column instead of running into the portrait (any name, any length) */
function fitName(root: HTMLElement) {
  const name = root.querySelector<HTMLElement>(".name"),
    copy = root.querySelector<HTMLElement>(".copy");
  if (!name || !copy || !copy.clientWidth) return;
  name.style.fontSize = "";
  const widest = Math.max(
    ...[...name.children].map((s) => (s as HTMLElement).scrollWidth)
  );
  if (widest > copy.clientWidth) {
    name.style.fontSize = `${
      (parseFloat(getComputedStyle(name).fontSize) * copy.clientWidth) / widest
    }px`;
  }
}

/** the hero's layers, as the Layers panel lists them (icon, name) — the sections below link to themselves */
const LAYERS: [string, string][] = [
  ["T", "Hello"],
  ["T", "Name · H1"],
  ["T", "Role"],
  ["¶", "Intro"],
  ["▭", "Buttons"],
  ["▣", "Portrait"],
  ["#", "Numbers"],
];
const SECTIONS: [string, string][] = [
  ["Numbers", "#numbers"],
  ["Featured Work", "#work"],
  ["Skills", "#skills"],
  ["Services", "#services"],
  ["Featured Blogs", "#blogs"],
  ["Contact", "/contact"],
];

function splitName(fullName?: string | null): [string, string] {
  if (!fullName) return [SITE.name[0], SITE.name[1]];
  const parts = fullName.trim().toUpperCase().split(/\s+/);
  if (parts.length === 1) return [parts[0], "."];
  const first = parts[0];
  const rest = parts.slice(1).join(" ");
  return [first, rest.endsWith(".") ? rest : `${rest}.`];
}

export function Hero({
  profile,
  about,
}: {
  profile?: Profile | null;
  about?: About | null;
}) {
  const root = useRef<HTMLElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0);
  const [done, setDone] = useState(false);
  const [ready, setReady] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });

  const nameParts = splitName(profile?.name);
  const roleText = profile?.title || SITE.role;
  const introText = profile?.subtitle || SITE.intro;
  const portraitSrc =
    SITE.portrait || profile?.avatar_url || "/jahid-hero-professional.png";
  const stats = [
    {
      value: about?.experience_years ?? SITE.stats[0].value,
      suffix: "+",
      label: "Years experience",
    },
    {
      value: about?.projects_count ?? SITE.stats[1].value,
      suffix: "+",
      label: "Products shipped",
    },
    {
      value: about?.clients_count ?? SITE.stats[2].value,
      suffix: "+",
      label: "Clients served",
      pad: true,
    },
  ];
  const availText =
    profile?.available_for_work === false
      ? "Engaged — Active Sprint"
      : "Available — Worldwide";
  const coordsText = profile?.location
    ? `23.8103° N, 90.4125° E — ${profile.location}`
    : SITE.coords;

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => {
      if (!root.current) return;
      setSize({
        w: Math.round(e.contentRect.width),
        h: Math.round(e.contentRect.height),
      });
      fitName(root.current);
    });
    if (board.current) ro.observe(board.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = root.current!;
    let ctx: gsap.Context | null = null,
      killed = false,
      layer: HTMLElement | null = null;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      queueMicrotask(() => {
        setReady(true);
        setDone(true);
      });
      return;
    }

    const startBuild = () => {
      if (killed || !el.isConnected) return;
      fitName(el);
      ctx = gsap.context(() => {
        prepare(el);
        setReady(true);
        gsap.fromTo(
          ".bg-grid",
          { opacity: 0 },
          { opacity: 1, duration: 1.2, delay: 0.2 }
        );
        const b = buildScene(el, {
          agents: [...el.querySelectorAll<HTMLElement>(".agent")],
          cluster: true,
          status: el.querySelector<HTMLElement>(".status"),
          layers: SITE.layers,
          every: 0.05,
          fillEvery: 0.11,
          onDone: () => setDone(true),
        });
        layer = b.layer;
      }, el);
    };

    const timer = setTimeout(startBuild, 600);
    document.fonts?.ready?.then(() => {
      clearTimeout(timer);
      startBuild();
    });

    return () => {
      killed = true;
      clearTimeout(timer);
      ctx?.revert();
      layer?.remove();
    };
  }, [run]);

  return (
    <section
      className={`hero${ready ? "" : " pre"}${done ? " is-done" : ""}`}
      ref={root}
      data-scene=""
      aria-label={`${nameParts.join(" ")}, ${roleText}`}
    >
      {/* the toolbar — shared navigation */}
      <header className="nav">
        <Link
          className="logo"
          href="/"
          data-o="5"
          data-b="type"
          data-label="Logo"
        >
          <T s={SITE.logo} />
        </Link>
        <span className="file" data-o="6" data-b="type" data-label="File">
          <T s={SITE.file} />
        </span>
        <nav className="links" data-o="7" data-b="fade" data-label="Nav · Menu">
          {SITE.nav.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <Link
          className="talk"
          href="/contact"
          data-o="8"
          data-b="fade"
          data-label="Button"
        >
          {SITE.talk} <span aria-hidden="true">↗</span>
        </Link>
      </header>

      {/* the Layers panel */}
      <aside className="panel layers" aria-label="Layers">
        <p className="pn-h">
          <span>Layers</span>
          <span>{LAYERS.length + SECTIONS.length + 1}</span>
        </p>
        <ul>
          <li className="ly frame" data-o="15" data-b="fade" data-label="Layer">
            <i>#</i>Hero<em>{size.w}×{size.h}</em>
          </li>
          {LAYERS.map(([ic, n], k) => (
            <li
              className={`ly sub${k === 1 ? " on" : ""}`}
              key={n}
              data-o="15"
              data-b="fade"
              data-label="Layer"
            >
              <i>{ic}</i>
              {n}
            </li>
          ))}
          {SECTIONS.map(([n, h]) => (
            <li
              className="ly frame shut"
              key={n}
              data-o="16"
              data-b="fade"
              data-label="Layer"
            >
              {h.startsWith("/") ? (
                <Link href={h}>
                  <i>#</i>
                  {n}
                </Link>
              ) : (
                <a href={h}>
                  <i>#</i>
                  {n}
                </a>
              )}
            </li>
          ))}
        </ul>
      </aside>

      {/* the canvas: rulers and the artboard */}
      <div className="stage">
        <div className="ruler rx" aria-hidden="true">
          {Array.from({ length: 16 }, (_, i) => (
            <span key={i} style={{ left: i * 100 }}>
              {i * 100}
            </span>
          ))}
        </div>
        <div className="ruler ry" aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} style={{ top: i * 100 }}>
              {i * 100}
            </span>
          ))}
        </div>
        <div className="board" ref={board}>
          <span className="board-tag" aria-hidden="true">
            Hero — <span className="on-d">Desktop</span>
            <span className="on-m">Mobile</span>
          </span>
          <div className="bg-grid" aria-hidden="true" />
          <div
            className="portrait"
            data-o="3"
            data-b="scan"
            data-label="Portrait · Jahid Hasan"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={portraitSrc} alt={profile?.name || "Jahid Hasan"} />
          </div>
          <div className="copy">
            <p className="hello" data-o="4" data-b="type" data-label="Text">
              <T s={SITE.hello} />
            </p>
            <h1 className="name">
              <span className="n1" data-o="1" data-b="type" data-label="H1">
                <T s={nameParts[0]} />
              </span>
              <span className="n2" data-o="2" data-b="type" data-label="H1">
                <T s={nameParts[1]} />
              </span>
            </h1>
            <p className="role" data-o="9" data-b="type" data-label="Label">
              <T s={roleText} />
            </p>
            <p className="intro" data-o="10" data-b="fade" data-label="Paragraph">
              {introText}
            </p>
            <div className="ctas" data-o="11" data-b="fade" data-label="Buttons">
              <Link className="btn" href={SITE.primary.href}>
                {SITE.primary.label} <span aria-hidden="true">→</span>
              </Link>
              <Link className="link" href={SITE.secondary.href}>
                {SITE.secondary.label}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* the Inspector */}
      <aside className="panel inspect" aria-label="Inspector">
        <p className="pn-h">
          <span>Inspector</span>
          <span>Design</span>
        </p>
        <div
          className="grp frame-grp"
          data-o="13"
          data-b="fade"
          data-label="Frame"
        >
          <p className="g-h">Frame</p>
          <div className="fields">
            <span>
              <i>W</i>
              {size.w}
            </span>
            <span>
              <i>H</i>
              {size.h}
            </span>
            <span>
              <i>X</i>0
            </span>
            <span>
              <i>Y</i>0
            </span>
          </div>
          <p className="fill">
            <b />
            #050505<em>100%</em>
          </p>
        </div>
        <div className="grp">
          <p className="g-h">Numbers</p>
          <ul className="stats">
            {stats.map((s) => (
              <li key={s.label} data-o="12" data-b="count" data-label="Stat">
                <b
                  data-n={s.value}
                  data-suffix={s.suffix}
                  data-pad={s.pad ? "2" : ""}
                >
                  {s.pad ? String(s.value).padStart(2, "0") : s.value}
                  {s.suffix}
                </b>
                <span>{s.label}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="grp">
          <p className="g-h">Status</p>
          <span className="avail" data-o="14" data-b="fade" data-label="Badge">
            <i />
            {availText}
          </span>
        </div>
      </aside>

      <footer className="foot">
        <span className="coords" data-o="17" data-b="type" data-label="Meta">
          <T s={coordsText} />
        </span>
        <span className="scroll" data-o="18" data-b="fade" data-label="Hint">
          Scroll ↓
        </span>
        <span className="ver" data-o="19" data-b="type" data-label="Meta">
          <T s={`100% · ${SITE.version}`} />
        </span>
      </footer>

      {/* the agents and their status */}
      <div className="agents" aria-hidden="true">
        {Array.from({ length: SITE.agents }, (_, i) => (
          <div className={`agent${i % 3 === 2 ? " inv" : ""}`} key={i}>
            <span className="ripple" />
            <svg viewBox="0 0 24 24" width="16" height="16">
              <path d="M4 2.5l15 8.2-6.6 1.6-3.1 6.9z" />
            </svg>
            {i % 2 === 0 && (
              <span className="tag">
                agent·{String(i + 1).padStart(2, "0")}
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="status" aria-live="polite">
        <i />
        <span className="st-text">Scanning page…</span>
        <span className="st-bar">
          <b />
        </span>
      </div>

      <button
        type="button"
        className={`replay${done ? " on" : ""}`}
        onClick={() => {
          setDone(false);
          setRun((r) => r + 1);
        }}
      >
        <span aria-hidden="true">↺</span> Replay the build
      </button>
    </section>
  );
}
