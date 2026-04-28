import {
  type User, type InsertUser,
  type Bounty, type InsertBounty,
  type Announcement, type InsertAnnouncement,
  users, bounties, announcements, siteConfig,
} from "@shared/schema";
import { db } from "./db";
import { eq, asc, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getBounties(): Promise<Bounty[]>;
  getBounty(id: number): Promise<Bounty | undefined>;
  createBounty(bounty: InsertBounty): Promise<Bounty>;
  updateBounty(id: number, bounty: Partial<InsertBounty>): Promise<Bounty | undefined>;
  deleteBounty(id: number): Promise<void>;
  getAnnouncements(): Promise<Announcement[]>;
  getAnnouncement(id: number): Promise<Announcement | undefined>;
  createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement>;
  updateAnnouncement(id: number, announcement: Partial<InsertAnnouncement>): Promise<Announcement | undefined>;
  deleteAnnouncement(id: number): Promise<void>;
  getConfig(key: string): Promise<string | undefined>;
  setConfig(key: string, value: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getBounties(): Promise<Bounty[]> {
    return db.select().from(bounties).orderBy(asc(bounties.sortOrder), asc(bounties.id));
  }

  async getBounty(id: number): Promise<Bounty | undefined> {
    const [bounty] = await db.select().from(bounties).where(eq(bounties.id, id));
    return bounty;
  }

  async createBounty(bounty: InsertBounty): Promise<Bounty> {
    const [created] = await db.insert(bounties).values(bounty).returning();
    return created;
  }

  async updateBounty(id: number, bounty: Partial<InsertBounty>): Promise<Bounty | undefined> {
    const [updated] = await db.update(bounties).set(bounty).where(eq(bounties.id, id)).returning();
    return updated;
  }

  async deleteBounty(id: number): Promise<void> {
    await db.delete(bounties).where(eq(bounties.id, id));
  }

  async getAnnouncements(): Promise<Announcement[]> {
    return db.select().from(announcements).orderBy(asc(announcements.sortOrder), asc(announcements.id));
  }

  async getAnnouncement(id: number): Promise<Announcement | undefined> {
    const [ann] = await db.select().from(announcements).where(eq(announcements.id, id));
    return ann;
  }

  async createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement> {
    const [created] = await db.insert(announcements).values(announcement).returning();
    return created;
  }

  async updateAnnouncement(id: number, announcement: Partial<InsertAnnouncement>): Promise<Announcement | undefined> {
    const [updated] = await db.update(announcements).set(announcement).where(eq(announcements.id, id)).returning();
    return updated;
  }

  async deleteAnnouncement(id: number): Promise<void> {
    await db.delete(announcements).where(eq(announcements.id, id));
  }

  async getConfig(key: string): Promise<string | undefined> {
    const [row] = await db.select().from(siteConfig).where(eq(siteConfig.key, key));
    return row?.value;
  }

  async setConfig(key: string, value: string): Promise<void> {
    await db.insert(siteConfig).values({ key, value }).onConflictDoUpdate({ target: siteConfig.key, set: { value } });
  }
}

export const storage = new DatabaseStorage();
