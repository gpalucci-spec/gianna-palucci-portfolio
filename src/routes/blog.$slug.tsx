import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, CheckCircle2, Clock, Linkedin, Share2 } from "lucide-react";
import { toast } from "sonner";
import { blogPosts, SITE_URL } from "@/data/posts";
import { site } from "@/data/site";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const post = blogPosts.find((p) => p.slug === params.slug) ?? null;
    return { post };
  },
  head: ({ loaderData }) => {
    const post = loaderData?.post;
    if (!post) {
      return {
        meta: [
          { title: "Articolo non trovato — Gianna Palucci" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const canonicalUrl = `${SITE_URL}/blog/${post.slug}`;
    return {
      meta: [
        { title: post.metaTitle },
        { name: "description", content: post.metaDescription },
        { name: "keywords", content: post.keywords.join(", ") },
        { property: "og:title", content: post.metaTitle },
        { property: "og:description", content: post.metaDescription },
        { property: "og:type", content: "article" },
        { property: "og:url", content: canonicalUrl },
        { property: "article:published_time", content: post.publishedAt },
        { property: "article:author", content: site.name },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: canonicalUrl }],
    };
  },
  component: BlogArticlePage,
});

function BlogArticlePage() {
  const { post } = Route.useLoaderData();

  if (!post) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-washi px-5 text-center text-ink">
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-vermilion">[404]</p>
        <h1 className="mt-3 text-4xl font-black">Articolo non trovato</h1>
        <p className="mt-3 max-w-md text-ink/80">
          L&apos;articolo che stai cercando potrebbe essere stato spostato o rinominato.
        </p>
        <Link
          to="/blog"
          className="mt-8 inline-flex items-center gap-2 border-2 border-ink bg-yamabuki px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-ink shadow-[4px_4px_0px_0px_var(--ink)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Torna al Blog
        </Link>
      </div>
    );
  }

  const canonicalUrl = `${SITE_URL}/blog/${post.slug}`;
  const relatedPosts = blogPosts.filter((p) => p.slug !== post.slug).slice(0, 2);

  const handleCopyArticleUrl = async () => {
    try {
      await navigator.clipboard.writeText(canonicalUrl);
      toast.success("Link dell'articolo copiato!");
    } catch {
      toast.error("Impossibile copiare il link.");
    }
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: post.title,
        description: post.metaDescription,
        datePublished: post.publishedAt,
        dateModified: post.publishedAt,
        inLanguage: "it-IT",
        keywords: post.keywords.join(", "),
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": canonicalUrl,
        },
        author: {
          "@type": "Person",
          name: site.name,
          jobTitle: site.role,
          url: SITE_URL,
          sameAs: [site.linkedin, site.facebook],
        },
        publisher: {
          "@type": "Person",
          name: site.name,
          url: SITE_URL,
        },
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
          {
            "@type": "ListItem",
            position: 3,
            name: post.title,
            item: canonicalUrl,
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
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5 md:px-8">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-ink hover:text-vermilion"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden /> Tutti gli articoli
          </Link>
          <a
            href="/#contatti"
            className="border-2 border-ink bg-vermilion px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-washi shadow-[3px_3px_0px_0px_var(--ink)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
          >
            Lavoriamo insieme
          </a>
        </div>
      </header>

      <article>
        <div className="border-b-2 border-ink bg-ink py-14 text-washi md:py-20">
          <div className="mx-auto max-w-3xl px-5 md:px-8">
            <nav aria-label="Breadcrumb" className="mb-6 font-mono text-xs uppercase tracking-widest text-washi/75">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <Link to="/" className="hover:text-yamabuki">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link to="/blog" className="hover:text-yamabuki">
                    Blog
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li className="font-bold text-yamabuki">{post.category}</li>
              </ol>
            </nav>

            <span className="inline-block border border-yamabuki bg-yamabuki/10 px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-yamabuki">
              {post.category}
            </span>

            <h1 className="mt-5 text-3xl font-black leading-[1.08] text-washi md:text-5xl">
              {post.title}
            </h1>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-washi/20 pt-5 text-sm text-washi/85">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex h-8 w-8 -rotate-3 items-center justify-center border-2 border-vermilion bg-vermilion font-display text-xs font-black text-washi">
                  GP
                </span>
                <div>
                  <p className="font-bold text-washi">{site.name}</p>
                  <p className="font-mono text-xs text-yamabuki">{site.role}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 font-mono text-xs">
                <time dateTime={post.publishedAt}>{post.publishedLabel}</time>
                <span className="inline-flex items-center gap-1 text-yamabuki">
                  <Clock className="h-3.5 w-3.5" aria-hidden /> {post.readingTime}
                </span>
                <button
                  type="button"
                  onClick={handleCopyArticleUrl}
                  aria-label="Copia link articolo"
                  className="inline-flex items-center gap-1 border border-washi/30 px-2.5 py-1 text-washi hover:border-yamabuki hover:text-yamabuki"
                >
                  <Share2 className="h-3.5 w-3.5" aria-hidden /> Condividi
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-3xl px-5 py-14 md:px-8 md:py-20">
          {/* Box In Sintesi */}
          <aside
            aria-label="Punti chiave dell'articolo"
            className="border-2 border-ink bg-yamabuki p-6 shadow-[6px_6px_0px_0px_var(--ink)] md:p-7"
          >
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-ink">
              IN SINTESI // KEY TAKEAWAYS
            </p>
            <ul className="mt-4 space-y-3">
              {post.keyTakeaways.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm font-bold leading-relaxed text-ink">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-vermilion" aria-hidden />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </aside>

          {/* Indice dei paragrafi */}
          <nav
            aria-label="Indice dell'articolo"
            className="mt-8 border-2 border-ink bg-washi p-5"
          >
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-cobalt">
              INDICE DEI CONTENUTI
            </p>
            <ol className="mt-3 space-y-1.5 text-sm font-bold">
              {post.sections.map((section, idx) => (
                <li key={idx}>
                  <a
                    href={`#paragrafo-${idx + 1}`}
                    className="inline-flex items-baseline gap-2 hover:text-vermilion hover:underline"
                  >
                    <span className="font-mono text-xs text-vermilion">0{idx + 1}.</span>
                    <span>{section.heading}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {/* Corpo editoriale */}
          <div className="mt-12 space-y-12">
            {post.sections.map((section, idx) => (
              <section key={idx} id={`paragrafo-${idx + 1}`} className="scroll-mt-24">
                <h2 className="text-2xl font-black leading-tight text-ink md:text-3xl">
                  {section.heading}
                </h2>
                <div className="mt-4 space-y-4 text-base leading-relaxed text-ink/90 md:text-lg">
                  {section.paragraphs.map((paragraph, pIdx) => (
                    <p key={pIdx}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {/* Box Autrice & Conversione */}
          <div className="mt-16 border-2 border-ink bg-ink p-7 text-washi shadow-[8px_8px_0px_0px_var(--vermilion)] md:p-8">
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-yamabuki">
              CONSULENZA &amp; STRATEGIA SOCIAL
            </p>
            <h2 className="mt-2 text-2xl font-black text-washi md:text-3xl">
              Vuoi applicare questo metodo al tuo brand?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-washi/85 md:text-base">
              Raccontami il tuo progetto: analizziamo insieme obiettivi, contenuti e campagne Meta Ads. Ti rispondo in 24 ore lavorative.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="/#contatti"
                className="inline-flex items-center gap-2 border-2 border-vermilion bg-vermilion px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-washi shadow-[4px_4px_0px_0px_var(--yamabuki)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
              >
                Richiedi una consulenza <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
              <a
                href={site.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border-2 border-washi/40 px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-washi hover:border-yamabuki hover:text-yamabuki"
              >
                <Linkedin className="h-4 w-4" aria-hidden /> Seguimi su LinkedIn
              </a>
            </div>
          </div>

          {/* Articoli correlati */}
          {relatedPosts.length > 0 && (
            <section aria-label="Articoli correlati" className="mt-16 border-t-2 border-ink pt-12">
              <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-vermilion">
                CONTINUA A LEGGERE
              </h2>
              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                {relatedPosts.map((rel) => (
                  <Link
                    key={rel.slug}
                    to="/blog/$slug"
                    params={{ slug: rel.slug }}
                    className="group flex flex-col justify-between border-2 border-ink bg-washi p-5 shadow-[4px_4px_0px_0px_var(--ink)] transition-transform hover:-translate-y-0.5"
                  >
                    <div>
                      <span className="bg-cobalt px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-washi">
                        {rel.category}
                      </span>
                      <h3 className="mt-3 text-lg font-black group-hover:text-vermilion">
                        {rel.title}
                      </h3>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 font-mono text-xs font-bold uppercase text-vermilion">
                      Leggi <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </div>
  );
}
