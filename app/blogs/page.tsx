import type { Metadata } from "next";
import Link from "next/link";
import { ScrollReveal } from "@/components/ScrollReveal";
import { getAllBlogPosts } from "@/lib/blogs";

export const metadata: Metadata = {
  title: "Blogs",
  description:
    "Essays and working notes on software craft, quiet interfaces, and visual computing.",
};

export default function BlogsPage() {
  const posts = getAllBlogPosts();

  return (
    <section
      aria-labelledby="blogs-heading"
      className="mx-auto w-full max-w-[65ch] py-4 text-center sm:py-6"
    >
      <ScrollReveal as="header" className="mb-12">
        <p className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#5E594F]">
          Notebook &amp; Essays
        </p>
        <h1
          id="blogs-heading"
          className="font-serif text-[32px] font-normal tracking-[-0.015em] text-[#1C1B18] leading-[1.25]"
        >
          Blogs
        </h1>
      </ScrollReveal>

      {posts.length === 0 ? (
        <ScrollReveal delay={90}>
          <p className="text-[17px] italic text-[#4B473F]">
            No essays published yet. Add a markdown or MDX file to{" "}
            <code className="font-mono text-[13px] not-italic">
              content/blogs
            </code>{" "}
            to begin.
          </p>
        </ScrollReveal>
      ) : (
        <ol className="focus-list divide-y divide-[#1C1B18]/15 border-t border-b border-[#1C1B18]/15">
          {posts.map((post, index) => (
            <li key={post.slug} className="py-8 sm:py-9">
              <ScrollReveal
                as="article"
                delay={index === 0 ? 90 : 0}
                className="flex flex-col items-center"
              >
                <time
                  dateTime={post.date}
                  className="mb-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#5E594F]"
                >
                  {post.formattedDate}
                </time>

                <h2 className="mb-2.5 font-serif text-[23px] font-normal leading-[1.35] text-[#1C1B18]">
                  <Link href={`/blogs/${post.slug}`} className="ink-link">
                    {post.title}
                  </Link>
                </h2>

                {post.summary ? (
                  <p className="w-full max-w-[54ch] text-justify hyphens-auto text-[16.5px] leading-[1.7] text-[#4B473F]">
                    {post.summary}
                  </p>
                ) : null}
              </ScrollReveal>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
