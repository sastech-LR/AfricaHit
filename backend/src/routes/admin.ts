import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { prisma } from "../prisma";
import { auth } from "../auth";

type Variables = {
  user: typeof auth.$Infer.Session.user | null;
  session: typeof auth.$Infer.Session.session | null;
};

const admin = new Hono<{ Variables: Variables }>();

// Admin stats overview
admin.get("/stats", async (c) => {
  const user = c.get("user");
  if (!user || user.role !== "admin") {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }
  const [trackCount, videoCount, newsCount, userCount] = await Promise.all([
    prisma.track.count(),
    prisma.video.count(),
    prisma.newsPost.count(),
    prisma.user.count(),
  ]);
  const totalPlays = await prisma.track.aggregate({ _sum: { plays: true } });
  const totalViews = await prisma.video.aggregate({ _sum: { views: true } });
  return c.json({
    data: {
      tracks: trackCount,
      videos: videoCount,
      news: newsCount,
      users: userCount,
      totalPlays: totalPlays._sum.plays || 0,
      totalViews: totalViews._sum.views || 0,
    },
  });
});

// List all users (admin only)
admin.get("/users", async (c) => {
  const user = c.get("user");
  if (!user || user.role !== "admin") {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      emailVerified: true,
    },
  });
  return c.json({ data: users });
});

// Promote user to admin
admin.patch(
  "/users/:id/role",
  zValidator("json", z.object({ role: z.enum(["user", "admin"]) })),
  async (c) => {
    const currentUser = c.get("user");
    if (!currentUser || currentUser.role !== "admin") {
      return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
    }
    const id = c.req.param("id");
    const { role } = c.req.valid("json");
    const updated = await prisma.user.update({ where: { id }, data: { role } });
    return c.json({ data: { id: updated.id, role: updated.role } });
  }
);

export { admin };
