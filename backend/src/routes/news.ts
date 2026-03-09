import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { prisma } from "../prisma";
import { CreateNewsPostSchema, UpdateNewsPostSchema } from "../types";
import { auth } from "../auth";

type Variables = {
  user: typeof auth.$Infer.Session.user | null;
  session: typeof auth.$Infer.Session.session | null;
};

const news = new Hono<{ Variables: Variables }>();

news.get("/", async (c) => {
  const posts = await prisma.newsPost.findMany({
    orderBy: { createdAt: "desc" },
  });
  return c.json({ data: posts });
});

news.get("/featured", async (c) => {
  const posts = await prisma.newsPost.findMany({
    where: { featured: true },
    orderBy: { createdAt: "desc" },
    take: 5,
  });
  return c.json({ data: posts });
});

news.get("/:id", async (c) => {
  const id = c.req.param("id");
  const post = await prisma.newsPost.findUnique({ where: { id } });
  if (!post) return c.json({ error: { message: "Post not found", code: "NOT_FOUND" } }, 404);
  return c.json({ data: post });
});

news.post("/", zValidator("json", CreateNewsPostSchema), async (c) => {
  const user = c.get("user");
  if (!user || user.role !== "admin") {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }
  const data = c.req.valid("json");
  const post = await prisma.newsPost.create({
    data: { ...data, publishedBy: user.id, id: crypto.randomUUID() },
  });
  return c.json({ data: post }, 201);
});

news.put("/:id", zValidator("json", UpdateNewsPostSchema), async (c) => {
  const user = c.get("user");
  if (!user || user.role !== "admin") {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }
  const id = c.req.param("id");
  const data = c.req.valid("json");
  const post = await prisma.newsPost.update({ where: { id }, data });
  return c.json({ data: post });
});

news.delete("/:id", async (c) => {
  const user = c.get("user");
  if (!user || user.role !== "admin") {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }
  const id = c.req.param("id");
  await prisma.newsPost.delete({ where: { id } });
  return c.body(null, 204);
});

export { news };
