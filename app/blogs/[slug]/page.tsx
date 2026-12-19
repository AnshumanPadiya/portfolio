import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote-client/rsc";
import type { MDXRemoteOptions } from "next-mdx-remote-client/rsc";
import remarkGfm from "remark-gfm";
import { FoldMark } from "@/components/FoldMark";
import { mdxComponents } from "@/components/MdxComponents";
import { ReadingProgress } from "@/components/ReadingProgress";
import { ScrollReveal } from "@/components/ScrollReveal";
import { getAllBlogSlugs, getBlogPostBySlug } from "@/lib/blogs";

interface BlogPostPageProps {
  readonly params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  return getAllBlogSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    return {
      title: "Post Not Found",
    };
  }

  return {
    title: post.title,
    description: post.summary,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.summary,
      publishedTime: post.date,
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const mdxOptions: MDXRemoteOptions = {
    mdxOptions: {
      remarkPlugins: [remarkGfm],
    },
  };

  return (
    <>
      <ReadingProgress />
      <article className="mx-auto w-full max-w-[65ch] py-4 sm:py-6">
        <ScrollReveal
          as="header"
          className="mb-12 border-b border-[#1C1B18]/15 pb-10 text-center"
        >
          <div className="mb-5 flex items-center justify-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#5E594F]">
            <time dateTime={post.date}>{post.formattedDate}</time>
            <span aria-hidden="true" className="text-[#1C1B18]/25">
              ·
            </span>
            <span>{post.readingTimeMinutes} min read</span>
          </div>

          <h1 className="mb-4 font-serif text-[32px] font-normal tracking-[-0.02em] text-[#1C1B18] sm:text-[38px] leading-[1.22]">
            {post.title}
          </h1>

          {post.summary ? (
            <p className="mx-auto w-full max-w-[52ch] text-justify hyphens-auto font-serif italic text-[18px] leading-[1.65] text-[#4B473F]">
              {post.summary}
            </p>
          ) : null}
        </ScrollReveal>

        <div className="text-left">
          <MDXRemote
            source={post.content}
            components={mdxComponents}
            options={mdxOptions}
          />
        </div>

        <ScrollReveal
          as="footer"
          className="mt-14 border-t border-[#1C1B18]/15 pt-10 text-center"
        >
          <div className="mb-6 flex justify-center text-[#1C1B18]/40">
            <FoldMark className="h-4 w-4" />
          </div>
          <Link
            href="/blogs"
            className="ink-link font-mono text-[11.5px] uppercase tracking-[0.14em] text-[#4B473F] hover:text-[#1C1B18]"
          >
            <span aria-hidden="true" className="arrow-w">
              ←
            </span>{" "}
            All writing
          </Link>
        </ScrollReveal>
      </article>
    </>
  );
}
