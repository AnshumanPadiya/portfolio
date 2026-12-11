import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const BLOGS_DIRECTORY = path.join(process.cwd(), "content", "blogs");
const SUPPORTED_EXTENSIONS = new Set([".mdx", ".md"]);

export interface BlogPostMeta {
  readonly slug: string;
  readonly title: string;
  readonly date: string;
  readonly formattedDate: string;
  readonly summary: string;
  readonly readingTimeMinutes: number;
}

export interface BlogPost extends BlogPostMeta {
  readonly content: string;
}

interface RawFrontmatter {
  title?: unknown;
  date?: unknown;
  summary?: unknown;
  draft?: unknown;
}

function formatEditorialDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

function estimateReadingTime(markdown: string): number {
  const plainText = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#*_~>\-\[\]()]/g, " ");

  const words = plainText.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

function getBlogFiles(): string[] {
  if (!fs.existsSync(BLOGS_DIRECTORY)) {
    return [];
  }

  return fs
    .readdirSync(BLOGS_DIRECTORY)
    .filter((file) => SUPPORTED_EXTENSIONS.has(path.extname(file).toLowerCase()));
}

interface ParsedBlogFile {
  readonly post: BlogPost;
  readonly draft: boolean;
}

function parseBlogFile(fileName: string): ParsedBlogFile {
  const ext = path.extname(fileName);
  const slug = path.basename(fileName, ext);
  const fullPath = path.join(BLOGS_DIRECTORY, fileName);
  const rawSource = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(rawSource);
  const frontmatter = data as RawFrontmatter;

  const title =
    typeof frontmatter.title === "string" && frontmatter.title.trim().length > 0
      ? frontmatter.title.trim()
      : slug;

  const date =
    typeof frontmatter.date === "string"
      ? frontmatter.date.trim()
      : frontmatter.date instanceof Date
        ? frontmatter.date.toISOString().slice(0, 10)
        : "1970-01-01";

  const summary =
    typeof frontmatter.summary === "string" ? frontmatter.summary.trim() : "";

  const draft = frontmatter.draft === true;

  return {
    draft,
    post: {
      slug,
      title,
      date,
      formattedDate: formatEditorialDate(date),
      summary,
      readingTimeMinutes: estimateReadingTime(content),
      content,
    },
  };
}

export function getAllBlogPosts(): readonly BlogPostMeta[] {
  const posts: BlogPostMeta[] = [];

  for (const file of getBlogFiles()) {
    const { post, draft } = parseBlogFile(file);
    if (draft) continue;

    posts.push({
      slug: post.slug,
      title: post.title,
      date: post.date,
      formattedDate: post.formattedDate,
      summary: post.summary,
      readingTimeMinutes: post.readingTimeMinutes,
    });
  }

  return posts.sort((a, b) => b.date.localeCompare(a.date));
}

export function getAllBlogSlugs(): readonly string[] {
  return getAllBlogPosts().map((post) => post.slug);
}

export function getBlogPostBySlug(slug: string): BlogPost | null {
  for (const ext of SUPPORTED_EXTENSIONS) {
    const candidate = path.join(BLOGS_DIRECTORY, `${slug}${ext}`);
    if (fs.existsSync(candidate)) {
      const { post, draft } = parseBlogFile(`${slug}${ext}`);
      return draft ? null : post;
    }
  }
  return null;
}
