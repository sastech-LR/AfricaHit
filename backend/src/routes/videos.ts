import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { prisma } from "../prisma";
import { CreateVideoSchema, UpdateVideoSchema } from "../types";
import { auth } from "../auth";

type Variables = {
  user: typeof auth.$Infer.Session.user | null;
  session: typeof auth.$Infer.Session.session | null;
};

const videos = new Hono<{ Variables: Variables }>();

videos.get("/", async (c) => {
  const videos = await prisma.video.findMany({
    orderBy: { createdAt: "desc" },
  });
  return c.json({ data: videos });
});

videos.get("/featured", async (c) => {
  const videos = await prisma.video.findMany({
    where: { featured: true },
    orderBy: { createdAt: "desc" },
    take: 10,
  });
  return c.json({ data: videos });
});

videos.get("/:id", async (c) => {
  const id = c.req.param("id");
  const video = await prisma.video.findUnique({ where: { id } });
  if (!video) return c.json({ error: { message: "Video not found", code: "NOT_FOUND" } }, 404);
  await prisma.video.update({ where: { id }, data: { views: { increment: 1 } } });
  return c.json({ data: video });
});

videos.post("/", zValidator("json", CreateVideoSchema), async (c) => {
  const user = c.get("user");
  if (!user || user.role !== "admin") {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }
  const data = c.req.valid("json");
  const video = await prisma.video.create({
    data: { ...data, uploadedBy: user.id, id: crypto.randomUUID() },
  });
  return c.json({ data: video }, 201);
});

videos.put("/:id", zValidator("json", UpdateVideoSchema), async (c) => {
  const user = c.get("user");
  if (!user || user.role !== "admin") {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }
  const id = c.req.param("id");
  const data = c.req.valid("json");
  const video = await prisma.video.update({ where: { id }, data });
  return c.json({ data: video });
});

videos.delete("/:id", async (c) => {
  const user = c.get("user");
  if (!user || user.role !== "admin") {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }
  const id = c.req.param("id");
  await prisma.video.delete({ where: { id } });
  return c.body(null, 204);
});

export { videos };
