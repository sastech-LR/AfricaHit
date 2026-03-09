import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { prisma } from "../prisma";
import { CreateTrackSchema, UpdateTrackSchema } from "../types";
import { auth } from "../auth";

type Variables = {
  user: typeof auth.$Infer.Session.user | null;
  session: typeof auth.$Infer.Session.session | null;
};

const tracks = new Hono<{ Variables: Variables }>();

// GET all tracks (public)
tracks.get("/", async (c) => {
  const tracks = await prisma.track.findMany({
    orderBy: { createdAt: "desc" },
  });
  return c.json({ data: tracks });
});

// GET featured tracks (public)
tracks.get("/featured", async (c) => {
  const tracks = await prisma.track.findMany({
    where: { featured: true },
    orderBy: { createdAt: "desc" },
    take: 10,
  });
  return c.json({ data: tracks });
});

// GET single track (public)
tracks.get("/:id", async (c) => {
  const id = c.req.param("id");
  const track = await prisma.track.findUnique({ where: { id } });
  if (!track) return c.json({ error: { message: "Track not found", code: "NOT_FOUND" } }, 404);
  // Increment plays
  await prisma.track.update({ where: { id }, data: { plays: { increment: 1 } } });
  return c.json({ data: track });
});

// POST create track (admin only)
tracks.post("/", zValidator("json", CreateTrackSchema), async (c) => {
  const user = c.get("user");
  if (!user || user.role !== "admin") {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }
  const data = c.req.valid("json");
  const track = await prisma.track.create({
    data: { ...data, uploadedBy: user.id, id: crypto.randomUUID() },
  });
  return c.json({ data: track }, 201);
});

// PUT update track (admin only)
tracks.put("/:id", zValidator("json", UpdateTrackSchema), async (c) => {
  const user = c.get("user");
  if (!user || user.role !== "admin") {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }
  const id = c.req.param("id");
  const data = c.req.valid("json");
  const track = await prisma.track.update({ where: { id }, data });
  return c.json({ data: track });
});

// DELETE track (admin only)
tracks.delete("/:id", async (c) => {
  const user = c.get("user");
  if (!user || user.role !== "admin") {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }
  const id = c.req.param("id");
  await prisma.track.delete({ where: { id } });
  return c.body(null, 204);
});

export { tracks };
