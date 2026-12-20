import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { expect, it } from "vitest";
import { blogPostsMeta } from "@/data/blogMeta";
import { readingMinutes } from "@/lib/reading";

it("stores the published reading time for every translation in the D1 seed", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(readFileSync("db/schema.sql", "utf8"));
    db.exec(readFileSync("db/seed.sql", "utf8"));
    const minutes = db.prepare("SELECT reading_time FROM blog_posts WHERE slug = ? AND lang = ?");
    for (const post of blogPostsMeta) {
      expect(minutes.get(post.slug, post.lang ?? "en")?.reading_time).toBe(readingMinutes(post));
    }
  } finally {
    db.close();
  }
});
