import Link from "next/link";
import parse from "html-react-parser";
import { format } from "date-fns";
import type { Blog } from "@/lib/types";
import BlogContent from "@/components/ui/BlogContent";
import LinkedInProfileBadge from "@/components/ui/LinkedInProfileBadge";
import { blogImageSrc } from "@/lib/content-seo";
import { SITE } from "./site";

function readingTime(content: string) {
  const words = content
    .replace(/<[^>]*>/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

function slugifyHeading(text: string, idx: number) {
  const clean = text
    .replace(/<[^>]*>/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return clean ? `sec-${clean}` : `sec-${idx + 1}`;
}

/**
 * Injects deterministic `id` attributes onto `<h2>` headings and extracts a Table of Contents,
 * plus strips any leading `<h1>` that duplicates the article title.
 */
function prepareArticleHtml(rawHtml: string) {
  const toc: Array<{ id: string; text: string }> = [];
  let idx = 0;

  // Strip a leading <h1>...</h1> if the author pasted the title inside the body
  const withoutLeadingH1 = rawHtml.replace(/^\s*<h1[^>]*>[\s\S]*?<\/h1>\s*/i, "");

  const html = withoutLeadingH1.replace(
    /<h2([^>]*)>([\s\S]*?)<\/h2>/gi,
    (full, attrs: string, inner: string) => {
      const plain = inner
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/\s+/g, " ")
        .trim();
      if (!plain) return full;
      const existingIdMatch = attrs.match(/\bid=["']([^"']+)["']/i);
      const id = existingIdMatch ? existingIdMatch[1] : slugifyHeading(plain, idx);
      idx += 1;
      toc.push({ id, text: plain });
      if (existingIdMatch) return full;
      return `<h2${attrs} id="${id}">${inner}</h2>`;
    }
  );

  return { html, toc };
}

export default function CrewArticle({ blog }: { blog: Blog }) {
  const cleanTitle = blog.title.replace(/<[^>]*>/g, "");
  const cleanExcerpt = blog.excerpt ? blog.excerpt.replace(/<[^>]*>/g, "").trim() : "";
  const mins = readingTime(blog.content || "");
  const { html, toc } = prepareArticleHtml(blog.content || "");

  return (
    <article className="crew-article">
      {/* Centered Editorial Article Header */}
      <header className="crew-article-head">
        <div className="crew-article-toprow">
          <Link href="/blogs" className="crew-back-pill" data-label="Link · Back to Journal">
            <span aria-hidden="true">←</span> Back to Journal
          </Link>

          <div className="crew-article-meta" data-label="Article · Meta">
            <span className="cam-cat">{blog.category || "Field Note"}</span>
            <span>·</span>
            <time dateTime={blog.created_at}>
              {format(new Date(blog.created_at), "MMMM dd, yyyy")}
            </time>
            <span>·</span>
            <span>{mins} min read</span>
            <span>·</span>
            <span>{blog.views ?? 0} views</span>
          </div>
        </div>

        <h1 className="crew-article-title" data-label="H1 · Article Title">
          {parse(blog.title)}
        </h1>

        {cleanExcerpt && (
          <p className="crew-article-lead" data-label="Lead · Summary">
            {cleanExcerpt}
          </p>
        )}

        <div className="crew-article-byline" data-label="Author · Byline">
          <div className="cab-author">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={SITE.footerPhoto} alt="Jahid Hasan" />
            <div>
              <strong>Jahid Hasan</strong>
              <span>Full-Stack Developer &amp; Interactive Web Engineer</span>
            </div>
          </div>

          {!!blog.tags?.length && (
            <ul className="cab-tags" aria-label="Article tags">
              {blog.tags.map((tag) => (
                <li key={tag} data-label={`Tag · ${tag}`}>
                  #{tag}
                </li>
              ))}
            </ul>
          )}
        </div>
      </header>

      {/* Full-Color Framed Cover Image */}
      {blog.cover_image && (
        <figure className="crew-article-cover" data-label="Cover · Illustration">
          <div className="cac-frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={blogImageSrc(blog.cover_image)} alt={cleanTitle} />
          </div>
          <figcaption>
            <span>fig. 01 — {cleanTitle}</span>
            <span>{blog.category || "Engineering Field Note"}</span>
          </figcaption>
        </figure>
      )}

      {/* 2-Column Editorial Layout: Sticky TOC / Specs Rail + Centered Reading Column */}
      <div className={`crew-article-layout${toc.length ? " has-toc" : ""}`}>
        {toc.length > 0 && (
          <aside className="crew-article-rail" aria-label="Table of contents">
            <div className="car-card" data-label="Panel · Contents">
              <div className="car-head">
                <span>On this page</span>
                <span>{String(toc.length).padStart(2, "0")} sections</span>
              </div>
              <nav>
                <ol className="car-toc">
                  {toc.map((item, i) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`}>
                        <i>{String(i + 1).padStart(2, "0")}</i>
                        <span>{item.text}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
              <div className="car-foot">
                <Link href="/blogs">← All field notes</Link>
              </div>
            </div>
          </aside>
        )}

        <div className="crew-article-main">
          <div className="crew-prose">
            <BlogContent html={html} articleTitle={cleanTitle} />
          </div>

          <LinkedInProfileBadge
            className="mt-16 border-t border-white/15 pt-12"
            headingClassName="text-2xl font-bold text-[#f4f4f2]"
          />

          <div className="crew-article-navfoot" data-label="Article · Actions">
            <Link href="/blogs" className="btn">
              ← Browse all articles
            </Link>
            <Link href="/contact" className="ct-copy">
              Discuss a project ↗
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
