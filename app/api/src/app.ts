/**
 * Express application composition root.
 * Wires together middleware, routes, and error handling.
 */
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import { config } from "../lib/env";
import { requestIds } from "./middleware/request-id";
import { errorHandler } from "./middleware/error-handler";
import healthRoutes from "./routes/health.routes";
import authRoutes from "./routes/auth.routes";
import projectRoutes from "./routes/projects.routes";
import generationRoutes from "./routes/generation.routes";
import documentRoutes from "./routes/documents.routes";
import adminRoutes from "./routes/admin.routes";
import billingRoutes from "./routes/billing.routes";
import domainRoutes from "./routes/domains.routes";
import deploymentRoutes from "./routes/deployments.routes";
import supportRoutes from "./routes/support.routes";
import abuseRoutes from "./routes/abuse.routes";
import customerRoutes from "./routes/customer.routes";
import verificationRoutes from "./routes/verification.routes";
import { servePublicSite } from "./routes/public-sites.routes";
import session from "express-session";
import { csrfProtection } from "./middleware/csrf";
import connectPgSimple from "connect-pg-simple";
import { Pool } from "pg";

const app = express();
app.set("trust proxy", 1);

// Security headers & CORS
app.use(helmet({ contentSecurityPolicy: false }));
app.use("/api", helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'none'"],
    },
  },
}));
app.use(cors({ origin: config.corsOrigin, credentials: true }));
// Editable documents embed optimized local image assets; allow several uploads per project.
app.use("/api/documents", express.json({ limit: "12mb" }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());


// Shared session store: in-memory sessions don't survive across serverless instances.
const PgStore = connectPgSimple(session);
const sessionStore =
  config.db.driver === "postgres"
    ? new PgStore({
        pool: new Pool({
          host: config.db.host,
          port: config.db.port,
          database: config.db.database,
          user: config.db.user,
          password: config.db.password,
          max: 2, // keep small: every serverless instance holds its own pool
          ssl: config.db.ssl ? { rejectUnauthorized: false } : false,
        }),
        tableName: "user_sessions",
        createTableIfMissing: false,
        pruneSessionInterval: false, // no background timers on serverless
      })
    : undefined; // sqlite/mysql dev keeps the default store

// Session middleware — must be before authentication routes
app.use(
  session({
    store: sessionStore,
    name: "maatix.sid",
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: config.isProd && !config.localMode,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  })
);

app.use(requestIds);
app.use(csrfProtection);

// A JSON-shaped 429 body so API clients (and the web proxy) can parse the
// rate-limit response like every other API error.
const rateLimitMessage = {
  error: {
    code: "RATE_LIMITED",
    message: "Too many requests. Please wait a moment and try again.",
  },
};

// Global rate limiter
app.use(rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitMessage,
}));

// Creating generation jobs is expensive, so it stays tightly limited. The
// editor polls job status every 2 seconds while a generation runs, so GETs
// get their own generous budget - otherwise one long generation would burn
// the creation limit and kill its own status polling with a 429.
app.post("/api/generation", rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitMessage,
}));
app.get("/api/generation/:jobId", rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitMessage,
}));

// Routes (order matters — health first, then auth, then protected)
app.use("/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/generation", generationRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/billing", billingRoutes);
app.use("/api/domains", domainRoutes);
app.use("/api/deployments", deploymentRoutes);
app.use("/api/support", supportRoutes);
app.use("/api/abuse", abuseRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/customer", customerRoutes);
app.use("/api/verification", verificationRoutes);

// Wildcard project hosts are rendered from the published component document.
app.use(servePublicSite);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: { code: "NOT_FOUND", message: "Route not found.", requestId: (res as any).getHeader("X-Request-ID") || "" } });
});

// Global error handler
app.use(errorHandler);

export { app };
export default app;