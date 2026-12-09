import { getCollection, type CollectionEntry } from 'astro:content';
import { authors, categories, tags, type Term } from '../data/archives';

export type Post = CollectionEntry<'posts'>;
export type Page = CollectionEntry<'pages'>;

export async function publishedPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => data.draft !== true);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function publishedPages(): Promise<Page[]> {
  return getCollection('pages', ({ data }) => data.draft !== true);
}

function withContentTerms(baseline: Term[], extra: string[]): Term[] {
  const labels = new Map(baseline.map((term) => [term.slug, term]));
  for (const slug of extra) {
    if (!labels.has(slug)) labels.set(slug, { slug, label: slug });
  }
  return [...labels.values()].sort((a, b) => a.label.localeCompare(b.label, 'pl'));
}

export async function categoryTerms(): Promise<Term[]> {
  const posts = await publishedPosts();
  return withContentTerms(
    categories,
    posts.flatMap((post) => post.data.categories),
  );
}

export async function tagTerms(): Promise<Term[]> {
  const posts = await publishedPosts();
  return withContentTerms(
    tags,
    posts.flatMap((post) => post.data.tags),
  );
}

export async function authorTerms(): Promise<Term[]> {
  const posts = await publishedPosts();
  return withContentTerms(
    authors,
    posts.map((post) => post.data.author).filter((author) => author.length > 0),
  );
}

export function postsInCategory(posts: Post[], slug: string): Post[] {
  return posts.filter((post) => post.data.categories.includes(slug));
}

export function postsWithTag(posts: Post[], slug: string): Post[] {
  return posts.filter((post) => post.data.tags.includes(slug));
}

export function postsByAuthor(posts: Post[], slug: string): Post[] {
  return posts.filter((post) => post.data.author === slug);
}
