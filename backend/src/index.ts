import "@vibecodeapp/proxy"; // DO NOT REMOVE OTHERWISE VIBECODE PROXY WILL NOT WORK
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { auth } from "./auth";
import { tracks } from "./routes/tracks";
import { videos } from "./routes/videos";
import { news } from "./routes/news";
import { admin } from "./routes/admin";
import { env } from "./env";

const app = new Hono<{
  Variables: {
    user: typeof auth.$Infer.Session.user | null;
    session: typeof auth.$Infer.Session.session | null;
  };
}>();

app.use("*", logger());

app.use(
  "*",
  cors({
    origin: (origin) => {
      if (!origin) return origin;
      const allowed = [
        /^http:\/\/localhost(:\d+)?$/,
        /^http:\/\/127\.0\.0\.1(:\d+)?$/,
        /^https:\/\/.*\.dev\.vibecode\.run$/,
        /^https:\/\/.*\.vibecode\.run$/,
        /^https:\/\/.*\.vibecodeapp\.com$/,
        /^https:\/\/.*\.vibecode\.dev$/,
        /^https:\/\/vibecode\.dev$/,
      ];
      return allowed.some((re) => re.test(origin)) ? origin : null;
    },
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
    credentials: true,
  })
);

// Auth middleware
app.use("*", async (c, next) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session) {
    c.set("user", null);
    c.set("session", null);
    await next();
    return;
  }
  c.set("user", session.user);
  c.set("session", session.session);
  await next();
});

// Auth routes
app.on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw));

// Health check
app.get("/health", (c) => c.json({ data: { status: "ok" } }));

// API routes
app.route("/api/tracks", tracks);
app.route("/api/videos", videos);
app.route("/api/news", news);
app.route("/api/admin", admin);

// Current user info
app.get("/api/me", (c) => {
  const user = c.get("user");
  if (!user) return c.body(null, 401);
  return c.json({ data: user });
});

const port = Number(env.PORT) || 3000;

export default {
  port,
  fetch: app.fetch,
};
