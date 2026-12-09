// Boost X entry (Node 22, standard library only): validates POSTS.json and copies it to the
// output directory. The entry itself is the posts: 4 posts of our own on X, all from one
// account (@v_vLiuXavier), each quoting a different @makefunai pool post, with @makefunai
// and play code makefun-kangaroo-glacier-pasta in each post's own words. The house reads
// POSTS.json from the repository, and the quotes and likes from X.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for
// /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const POST_URL = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

const raw = readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8');
const parsed: unknown = JSON.parse(raw);
if (!parsed || typeof parsed !== 'object' || !Array.isArray((parsed as { posts?: unknown }).posts)) {
  console.error('POSTS.json must be {"posts": ["https://x.com/<handle>/status/<id>", ...]}');
  process.exit(1);
}
const posts = (parsed as { posts: unknown[] }).posts;
if (posts.length < 1 || posts.length > 4) {
  console.error(`POSTS.json must name 1 to 4 posts, got ${posts.length}`);
  process.exit(1);
}
const seen = new Set<string>();
const handles = new Set<string>();
for (const post of posts) {
  if (typeof post !== 'string' || !POST_URL.test(post)) {
    console.error(`not a valid X post address: ${String(post)}`);
    process.exit(1);
  }
  handles.add(post.split('/')[3]);
  if (handles.size > 1) {
    console.error('all posts must be from one X account');
    process.exit(1);
  }
  if (seen.has(post)) {
    console.error(`duplicate post address: ${post}`);
    process.exit(1);
  }
  seen.add(post);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
console.log(`validated ${posts.length} post(s) and copied POSTS.json to ${OUTPUT_DIR}`);
