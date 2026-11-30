"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import toast from "react-hot-toast";
import type { About, Blog, Profile, Project, Skill } from "@/lib/types";
import {
  blogImageSrc,
  blogReadTime,
  projectDescription,
  projectImageAlt,
  projectRole,
} from "@/lib/content-seo";
import { CONTACT, SERVICES, SITE, WHY_CHOOSE_ME } from "./site";
import { buildScene, prepare } from "./build";
import { Hero } from "./Hero";
import { T } from "./T";

/**
 * Runs `buildScene` when a section scrolls into view inside `.crew-theme`.
 * Important:
 * - Does NOT call `prepare(el)` before intersection, so content is never stuck hidden
 *   when the section is taller than the viewport or when the user changes filters.
 * - Uses rootMargin + low threshold (0.01) and observe root `.crew-theme` so tall sections
 *   (like `/projects` with 30+ items) trigger immediately upon entering the viewport.
 */
function useSceneBuild(
  ref: React.RefObject<HTMLElement | null>,
  label: string,
  opts?: { count?: number; every?: number; fillEvery?: number }
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let built = false;
    let ctx: gsap.Context | null = null;
    let layer: HTMLElement | null = null;

    const scrollRoot = el.closest<HTMLElement>(".crew-theme") ?? null;

    const runBuild = () => {
      if (built || !el.isConnected) return;
      built = true;
      ctx = gsap.context(() => {
        prepare(el);
        const st = document.querySelector<HTMLElement>(".crew-theme .sec-status");
        const b = buildScene(el, {
          count: opts?.count ?? 8,
          status: st,
          label,
          every: opts?.every ?? 0.035,
          fillEvery: opts?.fillEvery ?? 0.07,
        });
        layer = b.layer;
      }, el);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || built) return;
        io.disconnect();
        runBuild();
      },
      { root: scrollRoot, threshold: 0.01, rootMargin: "0px 0px -40px 0px" }
    );

    io.observe(el);
    return () => {
      io.disconnect();
      ctx?.revert();
      layer?.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

const projectTypeLabel = (type: Project["project_type"] | undefined) =>
  type === "client"
    ? "Client / Freelance"
    : type === "personal"
      ? "Personal"
      : "Company (Dcastalia)";

/* ════════════════════════════════════════════════════════════════════
   LANDING PAGE
   Sections:
   1. Banner (Hero)
   2. Counter section with numbers
   3. Featured Projects
   4. Skills
   5. Services
   6. Featured Blogs
   ════════════════════════════════════════════════════════════════════ */

export function Home({
  profile,
  about,
  skills,
  projects,
  blogs,
}: {
  profile: Profile | null;
  about: About | null;
  skills: Skill[];
  projects: Project[];
  blogs: Blog[];
}) {
  return (
    <>
      <Hero profile={profile} about={about} />
      <CounterSection
        about={about}
        projectsCount={projects.length}
        skillsCount={skills.length}
      />
      <FeaturedProjectsSection projects={projects} />
      <SkillsSection skills={skills} />
      <ServicesSection />
      <FeaturedBlogsSection blogs={blogs} />
    </>
  );
}

/* ───────── 1. Counter Section with Dashboard Numbers ───────── */
function CounterSection({
  about,
  projectsCount,
  skillsCount,
}: {
  about: About | null;
  projectsCount: number;
  skillsCount: number;
}) {
  const root = useRef<HTMLElement>(null);
  useSceneBuild(root, "Numbers", { count: 8 });

  const years = about?.experience_years ?? 3;
  const shipped = about?.projects_count ?? (projectsCount || 30);
  const clients = about?.clients_count ?? 15;
  const stackCount = skillsCount || 18;

  const counters = [
    {
      n: "01",
      value: years,
      suffix: "+",
      label: "Years of Experience",
      detail:
        "Building interactive, production-grade web applications end-to-end.",
    },
    {
      n: "02",
      value: shipped,
      suffix: "+",
      label: "Products Delivered",
      detail:
        "Across finance, healthcare, education, corporate, and e-commerce.",
    },
    {
      n: "03",
      value: clients,
      suffix: "+",
      label: "Clients & Partners",
      detail:
        "Long-term engineering delivery built on clarity and accountability.",
    },
    {
      n: "04",
      value: stackCount,
      suffix: "+",
      label: "Core Technologies",
      detail:
        "React, Next.js, TypeScript, GSAP, PHP, Laravel, Yii2, MySQL & more.",
    },
  ];

  return (
    <section
      className="recog crew-counters"
      id="numbers"
      ref={root}
      data-scene=""
    >
      <div>
        <p className="mono-label" data-o="1" data-b="type" data-label="Label">
          <T s="01 / By The Numbers" />
        </p>
        <h2 className="rc-title">
          <span className="rc-t1" data-o="2" data-b="type" data-label="H2">
            <T s="The numbers." />
          </span>
          <span
            className="rc-t2"
            data-o="3"
            data-b="stroke"
            data-label="Stroke · H2"
          >
            The proof.
          </span>
        </h2>
        <p
          className="rc-line-text"
          data-o="4"
          data-b="fade"
          data-label="Paragraph"
        >
          Over {years}+ years engineering animated, high-performance websites
          and full-stack software from technical planning through launch.
        </p>
        <p
          className="rc-num"
          data-o="5"
          data-b="count"
          data-label="Stat · Total"
        >
          <b data-n={shipped} data-suffix="+">
            {shipped}+
          </b>
          <span>Products shipped to production</span>
        </p>
      </div>

      <div className="crew-counter-grid">
        {counters.map((item, i) => (
          <article
            key={item.n}
            className="crew-counter-card"
            data-o={String(6 + i)}
            data-b="count"
            data-label={`Counter · ${item.label}`}
          >
            <div className="cc-top">
              <span className="mono-label">{item.n}</span>
              <b data-n={item.value} data-suffix={item.suffix}>
                {item.value}
                {item.suffix}
              </b>
            </div>
            <h3>{item.label}</h3>
            <p>{item.detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ───────── 2. Featured Projects Section ───────── */
function FeaturedProjectsSection({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState("All");

  const categories = useMemo(() => {
    const cats = Array.from(
      new Set(projects.map((p) => p.category || "Web App"))
    );
    return ["All", ...cats.slice(0, 5)];
  }, [projects]);

  const visible = useMemo(() => {
    const list =
      filter === "All"
        ? projects
        : projects.filter((p) => (p.category || "Web App") === filter);
    return list.slice(0, 6);
  }, [projects, filter]);

  useSceneBuild(root, "Featured Work", {
    count: 10,
    every: 0.035,
    fillEvery: 0.08,
  });

  return (
    <section className="work" id="work" ref={root} data-scene="">
      <div className="wk-head">
        <p className="mono-label" data-o="1" data-b="type" data-label="Label">
          <T s="02 / Featured Projects" />
        </p>
        <h2 className="sec-title">
          <span className="st-a" data-o="2" data-b="type" data-label="H2">
            <T s="Featured " />
          </span>
          <span
            className="st-b"
            data-o="3"
            data-b="stroke"
            data-label="Stroke · H2"
          >
            projects.
          </span>
        </h2>
        <div
          className="filters"
          role="tablist"
          aria-label="Filter featured projects"
          data-o="4"
          data-b="fade"
          data-label="Filters"
        >
          {categories.map((cat) => {
            const count =
              cat === "All"
                ? projects.length
                : projects.filter((p) => (p.category || "Web App") === cat)
                    .length;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={filter === cat}
                onClick={() => setFilter(cat)}
              >
                {cat}
                <sup>{count}</sup>
              </button>
            );
          })}
        </div>
      </div>

      <div className="wk-grid">
        {visible.map((p, i) => (
          <ProjectCard
            key={p.id}
            project={p}
            index={i}
            wide={i === 0}
            animate={i < 6}
          />
        ))}
      </div>

      <div className="crew-sec-cta">
        <Link className="btn" href="/projects" data-label="Button · All Projects">
          View all projects <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}

function ProjectCard({
  project,
  index,
  wide,
  animate = true,
}: {
  project: Project;
  index: number;
  wide?: boolean;
  animate?: boolean;
}) {
  const chipRef = useRef<HTMLSpanElement>(null);
  const href = project.live_url || project.github_url || "/projects";
  const external = href.startsWith("http");
  const desc = projectDescription(project);
  const role = projectRole(project);
  const typeLabel = projectTypeLabel(project.project_type);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!chipRef.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    gsap.to(chipRef.current, {
      x: e.clientX - r.left,
      y: e.clientY - r.top,
      duration: 0.25,
      ease: "power3.out",
      overwrite: true,
    });
  };

  return (
    <article
      className={`wk-card${wide ? " wide" : ""}`}
      {...(animate
        ? {
            "data-o": String(5 + index),
            "data-b": "fade",
          }
        : {})}
      data-label={`Project · ${project.title}`}
    >
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noreferrer" : undefined}
        className="wk-card-link"
      >
        <div className="wk-media" onPointerMove={onMove}>
          <div className="wk-frame">
            {project.cover_image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={project.cover_image}
                alt={projectImageAlt(project)}
                loading="lazy"
              />
            ) : (
              <div className="wk-stand">
                <span className="ws-meta">
                  {project.category || "Project"} · {typeLabel}
                </span>
                <span className="ws-big">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="ws-what">
                  {project.tech_stack?.slice(0, 3).join(" · ")}
                </span>
              </div>
            )}
          </div>
          <span className="wk-chip" ref={chipRef} aria-hidden="true">
            <b>{project.live_url ? "Live Site ↗" : "Inspect ↗"}</b>
          </span>
        </div>
      </a>

      <div className="wk-cap">
        <div className="wk-cap-top">
          <span className="wk-n">{String(index + 1).padStart(2, "0")}</span>
          <h3>
            <a
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noreferrer" : undefined}
            >
              {project.title}
            </a>
          </h3>
          <span className="wk-meta">
            {project.category || "Web"} · {typeLabel}
          </span>
        </div>

        <div className="wk-cap-body">
          <p>{desc}</p>
          {role && <p className="crew-card-role">{role}</p>}
          {!!project.tech_stack?.length && (
            <div className="crew-card-tags">
              {project.tech_stack.slice(0, 5).map((tech) => (
                <span key={tech}>{tech}</span>
              ))}
            </div>
          )}
          <div className="crew-card-links">
            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noreferrer"
                className="link"
              >
                View Live ↗
              </a>
            )}
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noreferrer"
                className="link"
              >
                Source / Ref ↗
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/* ───────── 3. Skills Section (Landing Page) ───────── */
function SkillsSection({ skills }: { skills: Skill[] }) {
  const root = useRef<HTMLElement>(null);
  useSceneBuild(root, "Skills", { count: 8 });

  const marqueeItems = useMemo(() => {
    const names = skills.length
      ? skills.map((s) => s.name)
      : [
          "React",
          "Next.js",
          "TypeScript",
          "GSAP",
          "Tailwind CSS",
          "PHP",
          "Laravel",
          "MySQL",
        ];
    return [...names, ...names];
  }, [skills]);

  const groups = useMemo(() => {
    const map: Record<string, Skill[]> = {};
    skills.forEach((s) => {
      (map[s.category || "Core"] ||= []).push(s);
    });
    return Object.entries(map);
  }, [skills]);

  return (
    <section className="crew-skills-sec" id="skills" ref={root} data-scene="">
      {/* Marquee strip */}
      <div className="clients">
        <p className="mono-label" data-o="1" data-b="type" data-label="Label">
          <T s="03 / Technical Skills & Capabilities" />
        </p>
        <div className="marquee">
          <div className="mq-track">
            {marqueeItems.map((name, i) => (
              <span key={`${name}-${i}`}>
                {name}
                <i aria-hidden="true">✦</i>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Grouped skills from dashboard */}
      <div className="work" style={{ paddingTop: 90, paddingBottom: 100 }}>
        <div className="wk-head">
          <h2 className="sec-title">
            <span className="st-a" data-o="2" data-b="type" data-label="H2">
              <T s="The " />
            </span>
            <span
              className="st-b"
              data-o="3"
              data-b="stroke"
              data-label="Stroke · H2"
            >
              stack.
            </span>
          </h2>
          <Link
            className="btn"
            href="/skills"
            data-o="4"
            data-b="fade"
            data-label="Button"
          >
            Full skill breakdown →
          </Link>
        </div>

        <div className="crew-skill-groups-grid">
          {groups.map(([category, list], i) => (
            <article
              key={category}
              className="pr-card crew-skill-group-card"
              data-o={String(5 + i)}
              data-b="fade"
              data-label={`Discipline · ${category}`}
            >
              <div className="csg-head">
                <span className="mono-label">
                  {String(i + 1).padStart(2, "0")} / {category}
                </span>
                <span className="mono-label">{list.length} tools</span>
              </div>
              <ul className="crew-skill-bars">
                {list.slice(0, 6).map((skill) => (
                  <li
                    key={skill.id}
                    data-label={`${skill.name} · ${skill.proficiency}%`}
                  >
                    <div className="csb-row">
                      <strong>{skill.name}</strong>
                      <span>{skill.proficiency}%</span>
                    </div>
                    <div className="csb-track">
                      <i style={{ width: `${skill.proficiency}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── 4. Services Section (Landing Page) ───────── */
function ServicesSection() {
  const root = useRef<HTMLElement>(null);
  useSceneBuild(root, "Services", { count: 8 });

  return (
    <section
      className="process crew-services-sec"
      id="services"
      ref={root}
      data-scene=""
    >
      <div className="pr-head">
        <p className="mono-label" data-o="1" data-b="type" data-label="Label">
          <T s="04 / Services & Capabilities" />
        </p>
        <h2 className="sec-title">
          <span className="st-a" data-o="2" data-b="type" data-label="H2">
            <T s="What I " />
          </span>
          <span
            className="st-b"
            data-o="3"
            data-b="stroke"
            data-label="Stroke · H2"
          >
            deliver.
          </span>
        </h2>
        <div
          className="pr-bar"
          aria-hidden="true"
          data-o="4"
          data-b="line"
          data-label="Progress"
        >
          <b style={{ transform: "scaleX(1)" }} />
        </div>
      </div>

      <div className="crew-cards-4col">
        {SERVICES.map((s, i) => (
          <article
            className="pr-card"
            key={s.n}
            style={{ width: "100%" }}
            data-o={String(5 + i)}
            data-b="fade"
            data-label={`Service · ${s.title}`}
          >
            <span className="pr-n">{s.n}</span>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
            <span className="pr-out">{s.out}</span>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ───────── 5. Featured Blogs Section (Landing Page) ───────── */
function FeaturedBlogsSection({ blogs }: { blogs: Blog[] }) {
  const root = useRef<HTMLElement>(null);
  useSceneBuild(root, "Featured Blogs", { count: 8 });

  const featuredBlogs = blogs.slice(0, 3);

  return (
    <section className="work" id="blogs" ref={root} data-scene="">
      <div className="wk-head">
        <p className="mono-label" data-o="1" data-b="type" data-label="Label">
          <T s="05 / Featured Blogs & Field Notes" />
        </p>
        <h2 className="sec-title">
          <span className="st-a" data-o="2" data-b="type" data-label="H2">
            <T s="Featured " />
          </span>
          <span
            className="st-b"
            data-o="3"
            data-b="stroke"
            data-label="Stroke · H2"
          >
            articles.
          </span>
        </h2>
        <Link
          className="btn"
          href="/blogs"
          data-o="4"
          data-b="fade"
          data-label="Button"
        >
          All articles →
        </Link>
      </div>

      <div className="crew-blog-grid-3">
        {featuredBlogs.map((blog, i) => (
          <BlogCard key={blog.id} blog={blog} index={i} animate={i < 6} />
        ))}
      </div>
    </section>
  );
}

function BlogCard({
  blog,
  index,
  animate = true,
}: {
  blog: Blog;
  index: number;
  animate?: boolean;
}) {
  const cleanTitle = blog.title.replace(/<[^>]*>/g, "");
  const cleanExcerpt = (blog.excerpt || "").replace(/<[^>]*>/g, "");
  const dateStr = blog.created_at
    ? new Date(blog.created_at).toLocaleDateString("en", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";
  const mins = blogReadTime(blog);

  return (
    <Link
      href={`/blogs/${blog.slug}`}
      className="wk-card crew-blog-card"
      {...(animate
        ? {
            "data-o": String(5 + index),
            "data-b": "fade",
          }
        : {})}
      data-label={`Article · ${cleanTitle.slice(0, 24)}`}
    >
      <div className="wk-media">
        <div className="wk-frame">
          {blog.cover_image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={blogImageSrc(blog.cover_image)}
              alt={cleanTitle}
              loading="lazy"
            />
          ) : (
            <div className="wk-stand">
              <span className="ws-meta">
                {blog.category || "Article"} · {dateStr}
              </span>
              <span className="ws-big">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="ws-what">{mins} min read</span>
            </div>
          )}
        </div>
      </div>

      <div className="wk-cap">
        <div className="wk-cap-top">
          <span className="wk-n">{String(index + 1).padStart(2, "0")}</span>
          <h3>{cleanTitle}</h3>
        </div>
        <div className="wk-cap-body">
          <span className="wk-meta">
            {blog.category || "Article"} · {mins} min read
          </span>
          <p>{cleanExcerpt}</p>
          <span className="crew-read-more">{dateStr} · Read article ↗</span>
        </div>
      </div>
    </Link>
  );
}

/* ════════════════════════════════════════════════════════════════════
   ABOUT PAGE
   Sections:
   1. About Me (with personal portrait /jahid-about-professional.png & bio)
   2. Why Choose Me (6 principles)
   3. Experience (from dashboard about.timeline)
   4. Education (from dashboard about.education)
   ════════════════════════════════════════════════════════════════════ */

export function AboutPage({
  profile,
  about,
}: {
  profile: Profile | null;
  about: About | null;
}) {
  const aboutRef = useRef<HTMLElement>(null);
  const whyRef = useRef<HTMLElement>(null);
  const expRef = useRef<HTMLElement>(null);
  const eduRef = useRef<HTMLElement>(null);

  useSceneBuild(aboutRef, "About Me", { count: 8 });
  useSceneBuild(whyRef, "Why Choose Me", { count: 8 });
  useSceneBuild(expRef, "Experience", { count: 8 });
  useSceneBuild(eduRef, "Education", { count: 6 });

  const timeline =
    (about?.timeline as Array<{
      year?: string;
      title?: string;
      company?: string;
      description?: string;
      type?: string;
    }>) || [];

  const education =
    (about?.education as Array<{
      year?: string;
      degree?: string;
      school?: string;
      institution?: string;
      description?: string;
    }>) || [];

  const lead =
    about?.bio ||
    profile?.bio ||
    "I'm Jahid Hasan — an interactive web developer and full-stack engineer at Dcastalia Limited, building animated, high-performance websites with React, Next.js, GSAP, PHP, and Laravel.";

  const facts: [string, string][] = [
    ["Based in", profile?.location || "Dhaka, Bangladesh"],
    ["Experience", `${about?.experience_years ?? 3}+ Years`],
    ["Delivered", `${about?.projects_count ?? 30}+ Products`],
    ["Clients", `${about?.clients_count ?? 15}+ Worldwide`],
  ];

  return (
    <div className="crew-inner-page">
      {/* 1. About Me */}
      <section className="about" ref={aboutRef} data-scene="">
        <div className="ab-side">
          <p className="mono-label" data-o="1" data-b="type" data-label="Label">
            <T s="01 / About Me" />
          </p>
          <div
            className="ab-photo"
            data-o="2"
            data-b="scan"
            data-label="Portrait · Jahid Hasan"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={SITE.aboutPhoto} alt={profile?.name || "Jahid Hasan"} />
            <span className="ab-tag">
              {profile?.name || "Jahid Hasan"} ·{" "}
              {profile?.location || "Dhaka, BD"}
            </span>
          </div>
        </div>

        <div>
          <p className="mono-label" data-o="3" data-b="fade" data-label="Role">
            {profile?.title || SITE.role}
          </p>
          <h1
            className="sec-title"
            style={{ marginBottom: 28 }}
            data-o="4"
            data-b="type"
            data-label="H1 · Name"
          >
            <T s={profile?.name || "Jahid Hasan"} />
          </h1>
          <p className="ab-lead" data-o="5" data-b="fade" data-label="Biography">
            {lead}
          </p>

          <div className="ab-facts">
            {facts.map(([k, v], i) => (
              <div
                key={k}
                data-o={String(6 + i)}
                data-b="fade"
                data-label={`Fact · ${k}`}
              >
                <span>{k}</span>
                <b>{v}</b>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: 44,
              display: "flex",
              gap: 16,
              flexWrap: "wrap",
            }}
            data-o="10"
            data-b="fade"
            data-label="Actions"
          >
            <Link className="btn" href="/projects">
              Explore my projects →
            </Link>
            <Link
              className="btn"
              href="/contact"
              style={{
                background: "transparent",
                color: "var(--fg)",
                border: "1px solid var(--line)",
              }}
            >
              Discuss a project ↗
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Why Choose Me */}
      <section className="process crew-services-sec" ref={whyRef} data-scene="">
        <div className="pr-head">
          <p className="mono-label" data-o="1" data-b="type" data-label="Label">
            <T s="02 / Why Choose Me" />
          </p>
          <h2 className="sec-title">
            <span className="st-a" data-o="2" data-b="type" data-label="H2">
              <T s="Why work " />
            </span>
            <span
              className="st-b"
              data-o="3"
              data-b="stroke"
              data-label="Stroke · H2"
            >
              with me.
            </span>
          </h2>
          <div
            className="pr-bar"
            aria-hidden="true"
            data-o="4"
            data-b="line"
            data-label="Rule"
          >
            <b style={{ transform: "scaleX(1)" }} />
          </div>
        </div>

        <div className="crew-cards-3col">
          {WHY_CHOOSE_ME.map((item, i) => (
            <article
              key={item.n}
              className="pr-card"
              style={{ width: "100%" }}
              data-o={String(5 + i)}
              data-b="fade"
              data-label={`Principle · ${item.title}`}
            >
              <span className="pr-n">{item.n}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <span className="pr-out">{item.out}</span>
            </article>
          ))}
        </div>
      </section>

      {/* 3. Experience */}
      <section className="recog" ref={expRef} data-scene="">
        <div>
          <p className="mono-label" data-o="1" data-b="type" data-label="Label">
            <T s="03 / Experience" />
          </p>
          <h2 className="rc-title">
            <span className="rc-t1" data-o="2" data-b="type" data-label="H2">
              <T s="Career " />
            </span>
            <span
              className="rc-t2"
              data-o="3"
              data-b="stroke"
              data-label="Stroke · H2"
            >
              timeline.
            </span>
          </h2>
          <p
            className="rc-line-text"
            data-o="4"
            data-b="fade"
            data-label="Paragraph"
          >
            Roles and engineering responsibilities that shaped my full-stack and
            interactive development practice.
          </p>
        </div>

        <ul className="rc-list">
          {timeline.length ? (
            timeline.map((item, i) => (
              <li
                className="rc-row crew-exp-row"
                key={`${item.year}-${i}`}
                data-o={String(5 + i)}
                data-b="fade"
                data-label={`Role · ${item.title || i}`}
              >
                <span className="rc-line" aria-hidden="true" />
                <span className="rc-year">{item.year || "—"}</span>
                <div className="rc-award">
                  <strong>{item.title}</strong>
                  {item.description && (
                    <p className="crew-exp-desc">{item.description}</p>
                  )}
                </div>
                <span className="rc-proj">{item.company}</span>
              </li>
            ))
          ) : (
            <li className="rc-row">
              <span className="rc-year">NOW</span>
              <span className="rc-award">Interactive Web Developer</span>
              <span className="rc-proj">Dcastalia Limited</span>
            </li>
          )}
        </ul>
      </section>

      {/* 4. Education */}
      <section className="work" ref={eduRef} data-scene="">
        <div className="wk-head">
          <p className="mono-label" data-o="1" data-b="type" data-label="Label">
            <T s="04 / Education & Foundations" />
          </p>
          <h2 className="sec-title">
            <span className="st-a" data-o="2" data-b="type" data-label="H2">
              <T s="Academic " />
            </span>
            <span
              className="st-b"
              data-o="3"
              data-b="stroke"
              data-label="Stroke · H2"
            >
              foundations.
            </span>
          </h2>
        </div>

        <div className="crew-edu-grid">
          {education.length ? (
            education.map((ed, i) => (
              <article
                key={`${ed.degree}-${i}`}
                className="pr-card"
                style={{ width: "100%", minHeight: 260 }}
                data-o={String(4 + i)}
                data-b="fade"
                data-label={`Education · ${ed.degree || i}`}
              >
                <span className="pr-n">{String(i + 1).padStart(2, "0")}</span>
                <span className="mono-label" style={{ marginTop: 18 }}>
                  {ed.year || "Academic"}
                </span>
                <h3 style={{ marginTop: 10 }}>{ed.degree || "Degree"}</h3>
                <p style={{ color: "var(--fg)", fontWeight: 500 }}>
                  {ed.school || ed.institution}
                </p>
                {ed.description && (
                  <p style={{ marginTop: 10 }}>{ed.description}</p>
                )}
              </article>
            ))
          ) : (
            <p className="mono-label">
              Education details will appear here when added from the dashboard.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════
   PROJECT PAGE
   Project Listing with Proper Filtering:
   - Project Type tabs: Company (Dcastalia), Client / Freelance, Personal, All
   - Delivery Context banner when viewing Company projects
   - Industry / Category filter pills
   - Search input
   ════════════════════════════════════════════════════════════════════ */

export function ProjectsPage({ projects }: { projects: Project[] }) {
  const headRef = useRef<HTMLDivElement>(null);
  const [type, setType] = useState<"all" | Project["project_type"]>("company");
  const [industry, setIndustry] = useState("All");
  const [query, setQuery] = useState("");

  useSceneBuild(headRef, "Project Archive", { count: 8 });

  const typeProjects = useMemo(() => {
    if (type === "all") return projects;
    return projects.filter((p) => (p.project_type || "company") === type);
  }, [projects, type]);

  const industries = useMemo(() => {
    const set = new Set(typeProjects.map((p) => p.category || "General"));
    return ["All", ...Array.from(set).sort()];
  }, [typeProjects]);

  const filtered = useMemo(() => {
    return typeProjects.filter((p) => {
      const matchIndustry =
        industry === "All" || (p.category || "General") === industry;
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        `${p.title} ${p.description} ${p.category} ${(p.tech_stack || []).join(
          " "
        )}`
          .toLowerCase()
          .includes(q);
      return matchIndustry && matchQuery;
    });
  }, [typeProjects, industry, query]);

  const typeTabs: Array<{
    id: "all" | Project["project_type"];
    label: string;
    count: number;
    meta: string;
  }> = [
    {
      id: "company",
      label: "Company Projects",
      count: projects.filter((p) => (p.project_type || "company") === "company")
        .length,
      meta: "Dcastalia Team Delivery",
    },
    {
      id: "client",
      label: "Client / Freelance",
      count: projects.filter((p) => p.project_type === "client").length,
      meta: "Direct Client Engagements",
    },
    {
      id: "personal",
      label: "Personal Projects",
      count: projects.filter((p) => p.project_type === "personal").length,
      meta: "Independent Builds",
    },
    {
      id: "all",
      label: "All Projects",
      count: projects.length,
      meta: "Complete Archive",
    },
  ];

  return (
    <div className="crew-inner-page">
      <section className="work">
        <div className="wk-head" ref={headRef} data-scene="">
          <p className="mono-label" data-o="1" data-b="type" data-label="Label">
            <T s="Work Archive / Project Listing" />
          </p>
          <h1 className="sec-title">
            <span className="st-a" data-o="2" data-b="type" data-label="H1">
              <T s="Selected " />
            </span>
            <span
              className="st-b"
              data-o="3"
              data-b="stroke"
              data-label="Stroke · H1"
            >
              output.
            </span>
          </h1>
        </div>

        {/* Project Type Switcher Tabs */}
        <div className="crew-filter-panel" data-label="Filter Panel">
          <div
            className="crew-type-tabs"
            role="tablist"
            aria-label="Project ownership type"
          >
            {typeTabs.map((tab) => {
              const active = type === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`crew-type-tab${active ? " is-active" : ""}`}
                  onClick={() => {
                    setType(tab.id);
                    setIndustry("All");
                  }}
                >
                  <div className="ctt-top">
                    <span className="ctt-label">{tab.label}</span>
                    <b className="ctt-count">{tab.count}</b>
                  </div>
                  <span className="ctt-meta">{tab.meta}</span>
                </button>
              );
            })}
          </div>

          {type === "company" && (
            <div
              className="crew-context-banner"
              data-label="Context · Dcastalia"
            >
              <span className="mono-label">
                Delivery Context · Dcastalia Limited
              </span>
              <p>
                Built as part of the Dcastalia development team. These client
                projects are owned and delivered by Dcastalia; my role is
                presented as a contributing developer and project professional.
              </p>
            </div>
          )}

          {/* Sector / Industry Pills + Search */}
          <div className="crew-filter-bar">
            <div className="filters" role="tablist" aria-label="Filter by sector">
              {industries.map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={industry === item}
                  onClick={() => setIndustry(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="crew-search-box">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title, stack, sector…"
                aria-label="Search projects"
              />
            </div>
          </div>

          <div className="crew-filter-status">
            <span>
              Showing {String(filtered.length).padStart(2, "0")} of{" "}
              {String(typeProjects.length).padStart(2, "0")} projects
            </span>
            {(industry !== "All" || query) && (
              <button
                type="button"
                className="link"
                onClick={() => {
                  setIndustry("All");
                  setQuery("");
                }}
              >
                Reset filters ✕
              </button>
            )}
          </div>
        </div>

        {/* Project Grid — always visible so filtering and scrolling never hide items */}
        <div className="wk-grid">
          {filtered.map((p, i) => (
            <ProjectCard
              key={p.id}
              project={p}
              index={i}
              wide={false}
              animate={false}
            />
          ))}
        </div>

        {!filtered.length && (
          <div className="crew-empty-state">
            <p>No projects matched your current filter selection.</p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setType("all");
                setIndustry("All");
                setQuery("");
              }}
            >
              Show all projects
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════
   SKILLS PAGE (/skills)
   ════════════════════════════════════════════════════════════════════ */

export function SkillsPage({ skills }: { skills: Skill[] }) {
  const headRef = useRef<HTMLDivElement>(null);
  useSceneBuild(headRef, "Capabilities", { count: 8 });

  const groups = useMemo(() => {
    const map: Record<string, Skill[]> = {};
    skills.forEach((s) => {
      (map[s.category || "Engineering"] ||= []).push(s);
    });
    return Object.entries(map);
  }, [skills]);

  return (
    <div className="crew-inner-page">
      <section className="work">
        <div className="wk-head" ref={headRef} data-scene="">
          <p className="mono-label" data-o="1" data-b="type" data-label="Label">
            <T s="Capabilities / Full Technical Stack" />
          </p>
          <h1 className="sec-title">
            <span className="st-a" data-o="2" data-b="type" data-label="H1">
              <T s="Working " />
            </span>
            <span
              className="st-b"
              data-o="3"
              data-b="stroke"
              data-label="Stroke · H1"
            >
              system.
            </span>
          </h1>
        </div>

        <div className="crew-skill-groups-grid">
          {groups.map(([cat, list], i) => (
            <article
              key={cat}
              className="pr-card crew-skill-group-card"
              data-label={`Group · ${cat}`}
            >
              <div className="csg-head">
                <span className="mono-label">
                  {String(i + 1).padStart(2, "0")} / {cat}
                </span>
                <span className="mono-label">{list.length} capabilities</span>
              </div>
              <ul className="crew-skill-bars">
                {list.map((skill) => (
                  <li
                    key={skill.id}
                    data-label={`${skill.name} · ${skill.proficiency}%`}
                  >
                    <div className="csb-row">
                      <strong>{skill.name}</strong>
                      <span>{skill.proficiency}%</span>
                    </div>
                    <div className="csb-track">
                      <i style={{ width: `${skill.proficiency}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════
   BLOG PAGE (/blogs)
   Blog Listing with category filtering, search, and detail page links
   ════════════════════════════════════════════════════════════════════ */

export function BlogsPage({ blogs }: { blogs: Blog[] }) {
  const headRef = useRef<HTMLDivElement>(null);
  const [cat, setCat] = useState("All");
  const [query, setQuery] = useState("");
  useSceneBuild(headRef, "Journal", { count: 8 });

  const categories = useMemo(
    () => [
      "All",
      ...Array.from(
        new Set(blogs.map((b) => b.category || "Article"))
      ).sort(),
    ],
    [blogs]
  );

  const visible = useMemo(() => {
    return blogs.filter((b) => {
      const matchCat = cat === "All" || (b.category || "Article") === cat;
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        `${b.title} ${b.excerpt} ${(b.tags || []).join(" ")}`
          .toLowerCase()
          .includes(q);
      return matchCat && matchQuery;
    });
  }, [blogs, cat, query]);

  return (
    <div className="crew-inner-page">
      <section className="work">
        <div className="wk-head" ref={headRef} data-scene="">
          <p className="mono-label" data-o="1" data-b="type" data-label="Label">
            <T s="Journal / Engineering Field Notes" />
          </p>
          <h1 className="sec-title">
            <span className="st-a" data-o="2" data-b="type" data-label="H1">
              <T s="Field " />
            </span>
            <span
              className="st-b"
              data-o="3"
              data-b="stroke"
              data-label="Stroke · H1"
            >
              notes.
            </span>
          </h1>
        </div>

        <div className="crew-filter-panel" data-label="Blog Controls">
          <div className="crew-filter-bar">
            <div
              className="filters"
              role="tablist"
              aria-label="Filter articles by category"
            >
              {categories.map((c) => {
                const count =
                  c === "All"
                    ? blogs.length
                    : blogs.filter((b) => (b.category || "Article") === c)
                        .length;
                return (
                  <button
                    key={c}
                    type="button"
                    role="tab"
                    aria-selected={cat === c}
                    onClick={() => setCat(c)}
                  >
                    {c}
                    <sup>{count}</sup>
                  </button>
                );
              })}
            </div>

            <div className="crew-search-box">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles or tags…"
                aria-label="Search articles"
              />
            </div>
          </div>

          <div className="crew-filter-status">
            <span>
              Showing {String(visible.length).padStart(2, "0")} of{" "}
              {String(blogs.length).padStart(2, "0")} articles
            </span>
            {(cat !== "All" || query) && (
              <button
                type="button"
                className="link"
                onClick={() => {
                  setCat("All");
                  setQuery("");
                }}
              >
                Reset ✕
              </button>
            )}
          </div>
        </div>

        <div className="crew-blog-grid-3">
          {visible.map((b, i) => (
            <BlogCard key={b.id} blog={b} index={i} animate={false} />
          ))}
        </div>

        {!visible.length && (
          <div className="crew-empty-state">
            <p>No articles matched your search.</p>
          </div>
        )}
      </section>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════
   CONTACT PAGE (/contact)
   Contact Form + Contact Details + Personal Portrait + Interactive Map
   ════════════════════════════════════════════════════════════════════ */

export function ContactPage({ profile }: { profile: Profile | null }) {
  const root = useRef<HTMLElement>(null);
  const [sending, setSending] = useState(false);
  useSceneBuild(root, "Contact", { count: 8 });

  const email = profile?.email || CONTACT.email;
  const location = profile?.location || CONTACT.location;
  const github = profile?.github_url || CONTACT.github;
  const linkedin = profile?.linkedin_url || CONTACT.linkedin;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(form)),
    });
    setSending(false);
    if (res.ok) {
      toast.success("Message sent! I'll reply soon.");
      e.currentTarget.reset();
    } else {
      toast.error("Could not send message. Please try again.");
    }
  }

  return (
    <div className="crew-inner-page">
      <section className="recog crew-contact-page" ref={root} data-scene="">
        {/* Left column: Contact details + Editorial portrait */}
        <div>
          <p className="mono-label" data-o="1" data-b="type" data-label="Label">
            <T s="Contact / Start a Project" />
          </p>
          <h1 className="rc-title">
            <span className="rc-t1" data-o="2" data-b="type" data-label="H1">
              <T s="Start with a" />
            </span>
            <span
              className="rc-t2"
              data-o="3"
              data-b="stroke"
              data-label="Stroke · H1"
            >
              clear brief.
            </span>
          </h1>
          <p
            className="rc-line-text"
            data-o="4"
            data-b="fade"
            data-label="Paragraph"
          >
            For product development, interactive web engineering, technical
            leadership, or a project that needs a dependable delivery partner.
          </p>

          {/* Contact details ledger */}
          <ul
            className="crew-contact-details"
            data-o="5"
            data-b="fade"
            data-label="Contact Details"
          >
            <li>
              <span className="mono-label">01 / Email</span>
              <a href={`mailto:${email}`}>{email}</a>
            </li>
            <li>
              <span className="mono-label">02 / Based In</span>
              <strong>{location}</strong>
            </li>
            <li>
              <span className="mono-label">03 / GitHub</span>
              <a href={github} target="_blank" rel="noreferrer">
                {github.replace(/^https?:\/\//, "")} ↗
              </a>
            </li>
            <li>
              <span className="mono-label">04 / LinkedIn</span>
              <a href={linkedin} target="_blank" rel="noreferrer">
                {linkedin.replace(/^https?:\/\//, "")} ↗
              </a>
            </li>
            <li>
              <span className="mono-label">05 / Availability</span>
              <span className="avail">
                <i />
                {profile?.available_for_work === false
                  ? "Currently Engaged"
                  : "Available for new projects"}
              </span>
            </li>
          </ul>

          {/* Editorial contact portrait */}
          <div
            className="ab-photo"
            style={{ maxWidth: 280, marginTop: 36 }}
            data-o="6"
            data-b="scan"
            data-label="Portrait · Contact"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={SITE.contactPhoto} alt={profile?.name || "Jahid Hasan"} />
            <span className="ab-tag">Direct channel · Response within 24h</span>
          </div>
        </div>

        {/* Right column: Contact form */}
        <form
          onSubmit={submit}
          className="crew-form"
          data-o="7"
          data-b="fade"
          data-label="Form · Project Brief"
        >
          <div className="crew-form-head">
            <span className="mono-label">Project Brief Form</span>
            <span className="mono-label">All fields required *</span>
          </div>

          <div className="crew-form-grid">
            <label className="crew-field">
              <span>01 / Your Name *</span>
              <input
                name="name"
                required
                minLength={2}
                placeholder="Full name"
              />
            </label>
            <label className="crew-field">
              <span>02 / Email Address *</span>
              <input
                name="email"
                type="email"
                required
                placeholder="you@company.com"
              />
            </label>
          </div>

          <label className="crew-field">
            <span>03 / Subject *</span>
            <input
              name="subject"
              required
              minLength={2}
              placeholder="What are we building together?"
            />
          </label>

          <label className="crew-field">
            <span>04 / Message &amp; Project Details *</span>
            <textarea
              name="message"
              required
              minLength={10}
              rows={6}
              placeholder="Share the context, desired outcome, timeline, and any constraints that matter…"
            />
          </label>

          <button
            type="submit"
            className="btn"
            disabled={sending}
            style={{ border: 0, cursor: "pointer", alignSelf: "flex-start" }}
          >
            {sending ? "Sending message…" : "Send message"}{" "}
            <span aria-hidden="true">↗</span>
          </button>
        </form>
      </section>
    </div>
  );
}
