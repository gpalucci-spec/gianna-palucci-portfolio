import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, ArrowUpRight, BookOpen, Clock } from "lucide-react";
import { blogPosts, SITE_URL, type BlogCategory } from "@/data/posts";
import { site } from "@/data/site";

export const Route = createFileRoute("/blog")({
  head: () => ({
    meta: [
      { title: "Blog & Insight — Gianna Palucci | Social Media Strategy & Meta Ads" },
      {
        name: "description",
        content:
          "Articoli pratici su Social Media Strategy, KPI con metodo SMART, Meta Ads, Buyer Personas e Semiotica del Visibile a cura di Gianna Palucci.",
      },
      { property: "og:title", content: "Blog & Insight — Gianna Palucci" },
      {
        property: "og:description",
        content:
          "Strategia social, contenuti, Meta Ads e analisi dei dati: guide operative e approfondimenti di Gianna Palucci.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/blog` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/blog` }],
  }),
  component: BlogRouteComponent,
});

function BlogRouteComponent() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (pathname !== "/blog" && pathname !== "/blog/") {
    return <Outlet />;
  }
  return <BlogArchivePage />;
}

function BlogArchivePage() {
  const [selectedCategory, setSelectedCategory] = useState<"Tutti" | BlogCategory>("Tutti");

  const categories: ("Tutti" | BlogCategory)[] = [
    "Tutti",
    "Analisi & KPI",
    "Strategia",
    "Contenuti & Semiotica",
  ];

  const filteredPosts =
    selectedCategory === "Tutti"
      ? blogPosts
      : blogPosts.filter((post) => post.category === selectedCategory);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        name: `Blog — ${site.name}`,
        description:
          "Approfondimenti su Social Media Strategy, KPI, Meta Ads e Semiotica del Visibile.",
        url: `${SITE_URL}/blog`,
        inLanguage: "it-IT",
        author: {
          "@type": "Person",
          name: site.name,
          jobTitle: site.role,
          url: SITE_URL,
          sameAs: [site.linkedin, site.facebook],
        },
        blogPost: blogPosts.map((post) => ({
          "@type": "BlogPosting",
          headline: post.title,
          description: post.metaDescription,
          datePublished: post.publishedAt,
          url: `${SITE_URL}/blog/${post.slug}`,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Blog",
            item: `${SITE_URL}/blog`,
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-washi text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="border-b-2 border-ink bg-washi">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-ink hover:text-vermilion"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden /> Torna alla Home
          </Link>
          <a
            href="/#contatti"
            className="border-2 border-ink bg-vermilion px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-washi shadow-[3px_3px_0px_0px_var(--ink)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
          >
            Contattami
          </a>
        </div>
      </header>

      <section className="border-b-2 border-ink bg-ink py-16 text-washi md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <nav aria-label="Breadcrumb" className="mb-6 font-mono text-xs uppercase tracking-widest text-washi/75">
            <ol className="flex items-center gap-2">
              <li>
                <Link to="/" className="hover:text-yamabuki">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="font-bold text-yamabuki">Blog</li>
            </ol>
          </nav>

          <div className="mb-4 inline-flex items-center gap-2 border border-yamabuki bg-yamabuki/10 px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-yamabuki">
            <BookOpen className="h-3.5 w-3.5" aria-hidden />
            <span>INSIGHT &amp; METODO</span>
          </div>

          <h1 className="text-4xl font-black leading-[1.03] text-washi md:text-6xl">
            Blog<span className="text-vermilion">.</span>
          </h1>
          <p className="mt-6 max-w-2xl border-l-4 border-vermilion pl-5 text-lg leading-relaxed text-washi/90">
            Strategia social, KPI misurabili, Meta Ads e Semiotica del Visibile: guide operative per trasformare i dati in scelte editoriali efficaci.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <div className="mb-10 flex flex-wrap items-center gap-3" role="group" aria-label="Filtra per categoria">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`border-2 border-ink px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-all ${
                  active
                    ? "bg-ink text-yamabuki shadow-[4px_4px_0px_0px_var(--vermilion)]"
                    : "bg-washi text-ink hover:bg-yamabuki"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filteredPosts.map((post, i) => (
            <article
              key={post.slug}
              className="flex h-full flex-col justify-between border-2 border-ink bg-washi shadow-[6px_6px_0px_0px_var(--ink)] transition-transform hover:-translate-y-1"
            >
              <div>
                <div className="flex items-center justify-between border-b-2 border-ink bg-ink px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-washi">
                  <span className="text-yamabuki">{post.category}</span>
                  <span>0{i + 1}</span>
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-3 font-mono text-xs font-bold text-ink/70">
                    <time dateTime={post.publishedAt}>{post.publishedLabel}</time>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 text-cobalt">
                      <Clock className="h-3.5 w-3.5" aria-hidden /> {post.readingTime}
                    </span>
                  </div>

                  <h2 className="mt-3 text-2xl font-black leading-snug text-ink">
                    <Link
                      to="/blog/$slug"
                      params={{ slug: post.slug }}
                      className="hover:text-vermilion"
                    >
                      {post.title}
                    </Link>
                  </h2>

                  <p className="mt-3 text-sm leading-relaxed text-ink/85">{post.excerpt}</p>
                </div>
              </div>

              <div className="border-t-2 border-ink px-6 py-4">
                <Link
                  to="/blog/$slug"
                  params={{ slug: post.slug }}
                  className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-vermilion hover:underline"
                >
                  Leggi l&apos;articolo <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
