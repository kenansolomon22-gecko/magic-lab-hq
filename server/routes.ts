import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { storage } from "./storage";
import session from "express-session";
import { getGuildMemberCount } from "./discord-bot";

const bountySchema = z.object({
  title: z.string().min(1).max(200),
  prize: z.string().min(1).max(100),
  split: z.string().min(1).max(200),
  deadline: z.string().min(1).max(100),
  description: z.string().min(1).max(5000),
  imageUrl: z.string().url().max(500),
  color: z.string().max(20).default("#d946ef"),
  sortOrder: z.number().int().default(0),
});

const announcementSchema = z.object({
  text: z.string().min(1).max(1000),
  color: z.string().max(20).default("#d946ef"),
  sortOrder: z.number().int().default(0),
});

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.session && (req.session as any).isAdmin) {
    return next();
  }
  return res.status(401).json({ message: "Unauthorized" });
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.use(
    session({
      secret: process.env.SESSION_SECRET!,
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: "lax",
      },
    })
  );

  let cachedMemberCount: { count: number; fetchedAt: number } | null = null;

  app.get("/api/discord-members", async (_req, res) => {
    try {
      if (cachedMemberCount && Date.now() - cachedMemberCount.fetchedAt < 60000) {
        return res.json({ count: cachedMemberCount.count });
      }

      let count = await getGuildMemberCount();

      if (count === null) {
        try {
          const response = await fetch("https://discord.com/api/v10/invites/939dMxbd?with_counts=true");
          if (response.ok) {
            const data = await response.json();
            count = data.approximate_member_count ?? null;
          }
        } catch {}
      }

      if (count !== null) {
        cachedMemberCount = { count, fetchedAt: Date.now() };
      }

      return res.json({ count: count ?? cachedMemberCount?.count ?? null });
    } catch (error) {
      console.error("Discord member count fetch error:", error);
      return res.json({ count: cachedMemberCount?.count ?? null });
    }
  });

  app.get("/api/me-paid", async (_req, res) => {
    try {
      const value = await storage.getConfig("me_paid");
      const amount = value ? parseInt(value, 10) : 50000;
      return res.json({ amount });
    } catch (error) {
      return res.json({ amount: 50000 });
    }
  });

  app.get("/api/bounties", async (_req, res) => {
    try {
      const allBounties = await storage.getBounties();
      return res.json(allBounties);
    } catch (error) {
      console.error("Error fetching bounties:", error);
      return res.json([]);
    }
  });

  app.get("/api/announcements", async (_req, res) => {
    try {
      const allAnnouncements = await storage.getAnnouncements();
      return res.json(allAnnouncements);
    } catch (error) {
      console.error("Error fetching announcements:", error);
      return res.json([]);
    }
  });

  app.post("/api/admin/login", (req, res) => {
    const { password } = req.body;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminPassword) {
      return res.status(500).json({ message: "Admin password not configured" });
    }

    if (password === adminPassword) {
      (req.session as any).isAdmin = true;
      return res.json({ success: true });
    }

    return res.status(401).json({ message: "Invalid password" });
  });

  app.post("/api/admin/logout", (req, res) => {
    req.session.destroy(() => {});
    return res.json({ success: true });
  });

  app.get("/api/admin/check", (req, res) => {
    const isAdmin = req.session && (req.session as any).isAdmin;
    return res.json({ authenticated: !!isAdmin });
  });

  app.post("/api/admin/bounties", requireAdmin, async (req, res) => {
    const parsed = bountySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Validation failed", errors: parsed.error.flatten().fieldErrors });
    }
    const bounty = await storage.createBounty(parsed.data);
    return res.json(bounty);
  });

  app.put("/api/admin/bounties/:id", requireAdmin, async (req, res) => {
    const id = parseInt(req.params.id);
    const parsed = bountySchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Validation failed", errors: parsed.error.flatten().fieldErrors });
    }
    const bounty = await storage.updateBounty(id, parsed.data);
    if (!bounty) return res.status(404).json({ message: "Bounty not found" });
    return res.json(bounty);
  });

  app.delete("/api/admin/bounties/:id", requireAdmin, async (req, res) => {
    const id = parseInt(req.params.id);
    await storage.deleteBounty(id);
    return res.json({ success: true });
  });

  app.post("/api/admin/announcements", requireAdmin, async (req, res) => {
    const parsed = announcementSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Validation failed", errors: parsed.error.flatten().fieldErrors });
    }
    const announcement = await storage.createAnnouncement(parsed.data);
    return res.json(announcement);
  });

  app.put("/api/admin/announcements/:id", requireAdmin, async (req, res) => {
    const id = parseInt(req.params.id);
    const parsed = announcementSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Validation failed", errors: parsed.error.flatten().fieldErrors });
    }
    const announcement = await storage.updateAnnouncement(id, parsed.data);
    if (!announcement) return res.status(404).json({ message: "Announcement not found" });
    return res.json(announcement);
  });

  app.delete("/api/admin/announcements/:id", requireAdmin, async (req, res) => {
    const id = parseInt(req.params.id);
    await storage.deleteAnnouncement(id);
    return res.json({ success: true });
  });

  app.get("/api/admin/config/:key", requireAdmin, async (req, res) => {
    const value = await storage.getConfig(req.params.key);
    return res.json({ key: req.params.key, value: value ?? null });
  });

  app.put("/api/admin/config/:key", requireAdmin, async (req, res) => {
    const { value } = req.body;
    if (typeof value !== "string") {
      return res.status(400).json({ message: "Value must be a string" });
    }
    await storage.setConfig(req.params.key, value);
    return res.json({ key: req.params.key, value });
  });

  return httpServer;
}
