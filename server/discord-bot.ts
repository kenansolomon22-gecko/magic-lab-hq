import { Client, GatewayIntentBits, Message, ChannelType, Events } from "discord.js";
import { storage } from "./storage";
import { log } from "./index";
import type { InsertBounty } from "@shared/schema";

const GUILD_ID = "1421499587583021159";
const BOUNTY_CHANNEL_ID = "1424897098775658629";
const ANNOUNCEMENT_CHANNEL_ID = "1422402271341449236";
const SYNC_INTERVAL_MS = 6 * 60 * 60 * 1000;

let discordClient: Client | null = null;

export function getDiscordClient(): Client | null {
  return discordClient;
}

export async function getGuildMemberCount(): Promise<number | null> {
  if (!discordClient) return null;
  try {
    const guild = await discordClient.guilds.fetch(GUILD_ID);
    if (!guild) return null;
    const fullGuild = await guild.fetch();
    return fullGuild.memberCount || fullGuild.approximateMemberCount || null;
  } catch (err: any) {
    log(`Failed to get guild member count: ${err.message}`, "discord");
    return null;
  }
}

function cleanDiscordText(text: string): string {
  return text
    .replace(/<@!?\d+>/g, "")
    .replace(/<@&\d+>/g, "")
    .replace(/<#\d+>/g, "#channel")
    .replace(/@everyone/g, "")
    .replace(/@here/g, "")
    .replace(/\*\*/g, "")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/^>\s*/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function extractAnnouncementSummary(text: string): string {
  const cleaned = cleanDiscordText(text);
  const lines = cleaned.split("\n").map(l => l.trim()).filter(Boolean);
  if (lines.length === 0) return "";

  const firstLine = lines[0].trim();

  if (firstLine.length >= 15 && firstLine.length <= 120) {
    return firstLine;
  }

  if (firstLine.length > 120) {
    const cutoff = firstLine.lastIndexOf(" ", 117);
    return firstLine.substring(0, cutoff > 60 ? cutoff : 117) + "...";
  }

  const combined = lines.slice(0, 2).join(" -- ");
  if (combined.length <= 120) return combined;
  const cutoff = combined.lastIndexOf(" ", 117);
  return combined.substring(0, cutoff > 60 ? cutoff : 117) + "...";
}

function parseBountyFromMessage(msg: Message): {
  title: string;
  prize: string;
  split: string;
  deadline: string;
  description: string;
  imageUrl: string;
  color: string;
} | null {
  const content = msg.content.trim();
  if (!content || content.length < 5) return null;

  const cleaned = cleanDiscordText(content);
  const lines = cleaned.split("\n").map((l) => l.trim()).filter(Boolean);

  let title = "";
  let prize = "";
  let split = "";
  let deadline = "";
  let description = "";
  let color = "#d946ef";

  for (const line of lines) {
    const lower = line.toLowerCase();
    if (lower.startsWith("title:")) {
      title = line.slice(6).trim();
    } else if (lower.startsWith("prize:") || lower.startsWith("prize pool:")) {
      prize = line.slice(line.indexOf(":") + 1).trim();
    } else if (lower.startsWith("split:")) {
      split = line.slice(6).trim();
    } else if (lower.startsWith("deadline:")) {
      deadline = line.slice(9).trim();
    } else if (lower.startsWith("color:")) {
      color = line.slice(6).trim();
    } else if (lower.startsWith("description:")) {
      description = line.slice(12).trim();
    }
  }

  if (!title && lines.length > 0) {
    title = lines[0].replace(/^\*+|\*+$/g, "").replace(/^#+\s*/, "").replace(/^[🎉🎬🧪🏆📣📢🪄🎲🍿🚨💰⏰]+\s*/g, "").trim();
  }

  if (!description) {
    const descLines = lines.filter(
      (l) =>
        !l.toLowerCase().startsWith("title:") &&
        !l.toLowerCase().startsWith("prize:") &&
        !l.toLowerCase().startsWith("prize pool:") &&
        !l.toLowerCase().startsWith("split:") &&
        !l.toLowerCase().startsWith("deadline:") &&
        !l.toLowerCase().startsWith("color:") &&
        l !== title
    );
    description = descLines.join(" ").trim();
  }

  if (!title) return null;

  if (description.length > 300) {
    description = description.substring(0, 297) + "...";
  }

  const imageAttachment = msg.attachments.find((a) =>
    a.contentType?.startsWith("image/")
  );
  const imageUrl = imageAttachment?.url || "";

  const embedImage = msg.embeds.find((e) => e.image || e.thumbnail);
  const finalImageUrl =
    imageUrl ||
    embedImage?.image?.url ||
    embedImage?.thumbnail?.url ||
    "https://pbs.twimg.com/media/HCBejUTXgAE7Rv9.jpg";

  if (!prize) {
    const meMatch = content.match(/(\d[\d,]*)\s*\$ME/i);
    if (meMatch) prize = `${meMatch[1]} $ME`;
  }

  if (!split && prize) {
    const splitLines = lines.filter(l => /\d+\s*(st|nd|rd|th)\s*(place)?/i.test(l) || /🥇|🥈|🥉/i.test(l));
    if (splitLines.length > 0) {
      split = splitLines.map(l => l.replace(/^[\s-•]+/, "").trim()).join(" | ");
      if (split.length > 120) split = split.substring(0, 117) + "...";
    }
  }

  if (!deadline) {
    const deadlineMatch = cleaned.match(/deadline[:\s]+([^\n]+)/i);
    if (deadlineMatch) deadline = deadlineMatch[1].trim();
  }

  return {
    title,
    prize: prize || "TBD",
    split: split || prize || "TBD",
    deadline: deadline || "Check Discord",
    description: description || title,
    imageUrl: finalImageUrl,
    color,
  };
}

function parseAnnouncementFromMessage(msg: Message): {
  text: string;
  color: string;
} | null {
  const text = msg.content.trim();
  if (!text || text.length < 3) return null;

  const summary = extractAnnouncementSummary(text);
  if (!summary) return null;

  return { text: summary, color: "#d946ef" };
}

async function fetchChannel(client: Client, channelId: string): Promise<any | null> {
  try {
    const guilds = await client.guilds.fetch();
    for (const [, g] of guilds) {
      try {
        const fullGuild = await g.fetch();
        const channels = await fullGuild.channels.fetch();
        const ch = channels.get(channelId);
        if (ch) {
          return await ch.fetch();
        }
      } catch {}
    }
  } catch {}

  try {
    return await client.channels.fetch(channelId, { force: true });
  } catch {}

  return null;
}

async function syncAnnouncementsFromDiscord(client: Client) {
  try {
    const ch = await fetchChannel(client, ANNOUNCEMENT_CHANNEL_ID);
    if (!ch || !("messages" in ch)) {
      log("Cannot sync announcements: channel not accessible", "discord");
      return;
    }

    const msgs = await ch.messages.fetch({ limit: 10 });
    const colors = ["#d946ef", "#c084fc", "#f0abfc", "#a855f7", "#e879f9"];

    const freshSummaries: { text: string; color: string; sortOrder: number }[] = [];
    const sortedMsgs = [...msgs.values()];

    for (const msg of sortedMsgs) {
      const rawText = msg.content?.trim();
      if (!rawText || rawText.length < 3) continue;

      const summary = extractAnnouncementSummary(rawText);
      if (!summary || summary.length < 5) continue;

      freshSummaries.push({
        text: summary,
        color: colors[freshSummaries.length % colors.length],
        sortOrder: freshSummaries.length,
      });
    }

    if (freshSummaries.length === 0) {
      log("No announcements found in Discord, keeping existing data", "discord");
      return;
    }

    const existingAnnouncements = await storage.getAnnouncements();
    for (const ann of existingAnnouncements) {
      await storage.deleteAnnouncement(ann.id);
    }

    for (const item of freshSummaries) {
      await storage.createAnnouncement(item);
    }

    log(`Synced announcements: replaced ${existingAnnouncements.length} with ${freshSummaries.length} from Discord`, "discord");
  } catch (err: any) {
    log(`Announcement sync failed: ${err.message}`, "discord");
  }
}

async function syncBountiesFromDiscord(client: Client) {
  try {
    const ch = await fetchChannel(client, BOUNTY_CHANNEL_ID);
    if (!ch) {
      log("Cannot sync bounties: channel not accessible", "discord");
      return;
    }

    const colors = ["#d946ef", "#c084fc", "#f0abfc", "#a855f7", "#e879f9"];
    const freshBounties: InsertBounty[] = [];

    if (ch.type === ChannelType.GuildForum) {
      const threads = await ch.threads.fetchActive();

      for (const [, thread] of threads.threads) {
        let combinedContent = "";
        let bestImage = "";
        let starterContent = "";

        try {
          const starterMsg = await thread.fetchStarterMessage();
          if (starterMsg) {
            starterContent = starterMsg.content || "";
            combinedContent += starterContent + "\n";
            const imgAttach = starterMsg.attachments.find((a: any) => a.contentType?.startsWith("image/"));
            if (imgAttach) bestImage = imgAttach.url;
            const embedImg = starterMsg.embeds.find((e: any) => e.image || e.thumbnail);
            if (embedImg) bestImage = embedImg.image?.url || embedImg.thumbnail?.url || bestImage;
          }
        } catch (err: any) {
          log(`Could not fetch starter message for "${thread.name}": ${err.message}`, "discord");
        }

        const starterImage = bestImage;

        const msgs = await thread.messages.fetch({ limit: 10 });
        const allMsgs = [...msgs.values()].reverse();

        for (const m of allMsgs) {
          if (m.content && m.content !== starterContent) combinedContent += m.content + "\n";
          if (!starterImage) {
            const imgAttach = m.attachments.find((a: any) => a.contentType?.startsWith("image/"));
            if (imgAttach) bestImage = imgAttach.url;
            const embedImg = m.embeds.find((e: any) => e.image || e.thumbnail);
            if (embedImg) bestImage = embedImg.image?.url || embedImg.thumbnail?.url || bestImage;
          }
        }

        log(`Forum thread "${thread.name}" image: ${bestImage ? bestImage.substring(0, 80) + "..." : "(none)"}${starterImage ? " (from starter)" : " (from replies)"}`, "discord");
        log(`Forum thread "${thread.name}" starter (full): "${starterContent}"`, "discord");

        const starterLines = starterContent.split("\n").map((l: string) => cleanDiscordText(l).trim()).filter(Boolean);

        const title = thread.name || "";
        let prize = "";
        let split = "";
        let deadline = "";
        let description = "";
        let color = colors[freshBounties.length % colors.length];

        const allMeAmounts: number[] = [];
        const meMatches = starterContent.matchAll(/(\d[\d,]*)\s*\$ME/gi);
        for (const m of meMatches) {
          const num = parseInt(m[1].replace(/,/g, ""), 10);
          if (!isNaN(num) && num > 0) allMeAmounts.push(num);
        }

        const prizePoolMatch = starterContent.match(/prize\s*pool[:\s]*(\d[\d,]*)\s*\$ME/i);
        if (prizePoolMatch) {
          prize = `${prizePoolMatch[1]} $ME`;
        } else if (allMeAmounts.length > 0) {
          const maxAmount = Math.max(...allMeAmounts);
          prize = `${maxAmount.toLocaleString()} $ME`;
        }

        const placePatterns = [
          { regex: /🥇\s*(\d[\d,]*)\s*\$ME/i, label: "1st" },
          { regex: /🥈\s*(\d[\d,]*)\s*\$ME/i, label: "2nd" },
          { regex: /🥉\s*(\d[\d,]*)\s*\$ME/i, label: "3rd" },
        ];
        const splitParts: string[] = [];
        for (const p of placePatterns) {
          const m = starterContent.match(p.regex);
          if (m) splitParts.push(`${p.label}: ${m[1]} $ME`);
        }
        if (splitParts.length > 0) {
          split = splitParts.join(" | ");
        } else {
          const placeLineRegex = /(\d+)\s*(st|nd|rd|th)\s*(place)?[:\s\-]*(\d[\d,]*)\s*\$ME/gi;
          const placeLineMatches = starterContent.matchAll(placeLineRegex);
          for (const m of placeLineMatches) {
            splitParts.push(`${m[1]}${m[2]}: ${m[4]} $ME`);
          }
          if (splitParts.length > 0) split = splitParts.join(" | ");
        }

        const deadlineMatch = starterContent.match(/⏰\s*deadline[:\s]*([^\n]+)/i)
          || starterContent.match(/deadline[:\s]*([^\n]{5,40})/i);
        if (deadlineMatch) {
          deadline = cleanDiscordText(deadlineMatch[1]).replace(/^[:\s]+/, "").trim();
          if (deadline.length > 50) deadline = deadline.substring(0, 47) + "...";
        }

        const descLines = starterLines.filter((l: string) => {
          const lower = l.toLowerCase();
          const titleCleaned = cleanDiscordText(title).toLowerCase().replace(/[🧪🎬🏆📣📢🪄🎲🍿🚨💰⏰🧭🛠️📤]+/g, "").trim();
          const lineCleaned = lower.replace(/[🧪🎬🏆📣📢🪄🎲🍿🚨💰⏰🧭🛠️📤]+/g, "").trim();
          const isTitle = lineCleaned === titleCleaned || lineCleaned.includes(titleCleaned + " is live") || lineCleaned.includes(titleCleaned);
          return !l.startsWith("http") && !lower.includes("prize pool") &&
            !/^prize\s/i.test(l) && !/^prize:/i.test(l) &&
            !/^(🥇|🥈|🥉)/.test(l) && !/^\d+\s*(st|nd|rd|th)\s*(place)?/i.test(l) &&
            !lower.startsWith("deadline") && !/⏰/.test(l) && !isTitle &&
            !/^\$ME/i.test(l) && !l.match(/https?:\/\/\S+/) &&
            !/^-{3,}$/.test(l.trim()) &&
            l.length > 5;
        });
        const cleanedDescLines = descLines.map((l: string) => l.replace(/https?:\/\/\S+/g, "").trim()).filter(Boolean);
        if (cleanedDescLines.length > 0) {
          description = cleanedDescLines.join(" ").trim();
          if (description.length > 500) description = description.substring(0, 497) + "...";
        }

        if (!title) continue;

        if (!bestImage) bestImage = "https://pbs.twimg.com/media/HCBejUTXgAE7Rv9.jpg";

        freshBounties.push({
          title,
          prize: prize || "See Discord",
          split: split || (prize ? prize : "See Discord"),
          deadline: deadline || "Check Discord",
          description: description || `Check the ${title} thread in Discord for full details and submission guidelines.`,
          imageUrl: bestImage,
          color,
          sortOrder: freshBounties.length,
        });
      }
    } else if ("messages" in ch) {
      const msgs = await ch.messages.fetch({ limit: 5 });

      for (const [, msg] of msgs) {
        if (msg.author.bot) continue;
        const parsed = parseBountyFromMessage(msg);
        if (!parsed) continue;

        parsed.color = colors[freshBounties.length % colors.length];
        freshBounties.push({
          ...parsed,
          sortOrder: freshBounties.length,
        });
      }
    }

    if (freshBounties.length === 0) {
      log("No bounties found in Discord, keeping existing data", "discord");
      return;
    }

    const existingBounties = await storage.getBounties();
    for (const b of existingBounties) {
      await storage.deleteBounty(b.id);
    }

    for (const item of freshBounties) {
      await storage.createBounty(item);
    }

    log(`Synced bounties: replaced ${existingBounties.length} with ${freshBounties.length} from Discord`, "discord");
  } catch (err: any) {
    log(`Bounty sync failed: ${err.message}`, "discord");
  }
}

export async function startDiscordBot() {
  const token = process.env.DISCORD_BOT_TOKEN;
  if (!token) {
    log("DISCORD_BOT_TOKEN not set, skipping Discord bot", "discord");
    return;
  }

  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
    ],
  });

  discordClient = client;

  client.once("ready", async () => {
    log(`Discord bot connected as ${client.user?.tag}`, "discord");
    if (client.user) {
      const inviteUrl = `https://discord.com/api/oauth2/authorize?client_id=${client.user.id}&permissions=66560&scope=bot`;
      log(`Bot invite URL: ${inviteUrl}`, "discord");
    }

    const guilds = await client.guilds.fetch();
    log(`Bot is in ${guilds.size} guild(s):`, "discord");
    for (const [id, g] of guilds) {
      log(`  - ${g.name} (${id})`, "discord");
    }

    let targetGuild: any = null;
    for (const [id, g] of guilds) {
      try {
        const fullGuild = await g.fetch();
        const channels = await fullGuild.channels.fetch();
        const hasBounty = channels.has(BOUNTY_CHANNEL_ID);
        const hasAnnouncement = channels.has(ANNOUNCEMENT_CHANNEL_ID);
        if (hasBounty || hasAnnouncement) {
          targetGuild = fullGuild;
          log(`Found target guild: ${fullGuild.name} (${id}) with ${channels.size} channels`, "discord");
          for (const [label, chId] of [["Bounties", BOUNTY_CHANNEL_ID], ["Announcements", ANNOUNCEMENT_CHANNEL_ID]] as const) {
            const ch = channels.get(chId);
            if (ch) {
              log(`  ${label}: #${ch.name} (type: ${ChannelType[ch.type]})`, "discord");
            } else {
              log(`  ${label}: NOT FOUND (${chId})`, "discord");
            }
          }
          break;
        }
      } catch (err: any) {
        log(`Error fetching guild ${id}: ${err.message}`, "discord");
      }
    }

    if (!targetGuild) {
      log("Could not find guild with target channels. Trying direct channel fetch...", "discord");
      for (const [label, chId] of [["Bounties", BOUNTY_CHANNEL_ID], ["Announcements", ANNOUNCEMENT_CHANNEL_ID]] as const) {
        try {
          const ch = await client.channels.fetch(chId, { force: true });
          if (ch) {
            const typeName = ChannelType[ch.type] || `unknown(${ch.type})`;
            const name = "name" in ch ? (ch as any).name : "no-name";
            log(`  ${label}: #${name} (type: ${typeName}) - direct fetch OK`, "discord");
          }
        } catch (err: any) {
          log(`  ${label}: direct fetch failed - ${err.message}`, "discord");
        }
      }
    }

    await syncAnnouncementsFromDiscord(client);
    await syncBountiesFromDiscord(client);

    setInterval(async () => {
      log("Running scheduled 6-hour sync...", "discord");
      await syncAnnouncementsFromDiscord(client);
      await syncBountiesFromDiscord(client);
    }, SYNC_INTERVAL_MS);
    log(`Scheduled sync every ${SYNC_INTERVAL_MS / 3600000} hours`, "discord");
  });

  let bountySyncTimer: ReturnType<typeof setTimeout> | null = null;
  let announcementSyncTimer: ReturnType<typeof setTimeout> | null = null;
  const DEBOUNCE_MS = 5000;

  function debounceBountySync() {
    if (bountySyncTimer) clearTimeout(bountySyncTimer);
    bountySyncTimer = setTimeout(async () => {
      log("Bounty change detected — running full bounty sync...", "discord");
      await syncBountiesFromDiscord(client);
    }, DEBOUNCE_MS);
  }

  function debounceAnnouncementSync() {
    if (announcementSyncTimer) clearTimeout(announcementSyncTimer);
    announcementSyncTimer = setTimeout(async () => {
      log("Announcement change detected — running full announcement sync...", "discord");
      await syncAnnouncementsFromDiscord(client);
    }, DEBOUNCE_MS);
  }

  function isRelevantChannel(channelId: string, parentId: string | null): { bounty: boolean; announcement: boolean } {
    return {
      bounty: channelId === BOUNTY_CHANNEL_ID || parentId === BOUNTY_CHANNEL_ID,
      announcement: channelId === ANNOUNCEMENT_CHANNEL_ID || parentId === ANNOUNCEMENT_CHANNEL_ID,
    };
  }

  client.on("messageCreate", async (msg) => {
    const channelId = msg.channel.id;
    const parentId = "parentId" in msg.channel ? (msg.channel as any).parentId : null;
    const { bounty, announcement } = isRelevantChannel(channelId, parentId);

    if (bounty) {
      log(`New message in bounties from ${msg.author.username}: "${msg.content.substring(0, 60)}..."`, "discord");
      debounceBountySync();
    }
    if (announcement) {
      log(`New message in announcements from ${msg.author.username}: "${msg.content.substring(0, 60)}..."`, "discord");
      debounceAnnouncementSync();
    }
  });

  client.on("messageDelete", async (msg) => {
    const channelId = msg.channelId;
    const parentId = "parentId" in msg.channel ? (msg.channel as any).parentId : null;
    const { bounty, announcement } = isRelevantChannel(channelId, parentId);

    if (bounty) {
      log("Message deleted in bounties — triggering sync...", "discord");
      debounceBountySync();
    }
    if (announcement) {
      log("Message deleted in announcements — triggering sync...", "discord");
      debounceAnnouncementSync();
    }
  });

  client.on("messageDeleteBulk", async (msgs) => {
    const first = msgs.first();
    if (!first) return;
    const channelId = first.channelId;
    const parentId = "parentId" in first.channel ? (first.channel as any).parentId : null;
    const { bounty, announcement } = isRelevantChannel(channelId, parentId);

    if (bounty) {
      log(`Bulk delete in bounties (${msgs.size} msgs) — triggering sync...`, "discord");
      debounceBountySync();
    }
    if (announcement) {
      log(`Bulk delete in announcements (${msgs.size} msgs) — triggering sync...`, "discord");
      debounceAnnouncementSync();
    }
  });

  client.on("threadCreate", async (thread) => {
    if (thread.parentId === BOUNTY_CHANNEL_ID) {
      log(`New bounty thread created: "${thread.name}" — triggering sync...`, "discord");
      debounceBountySync();
    }
  });

  client.on("threadDelete", async (thread) => {
    if (thread.parentId === BOUNTY_CHANNEL_ID) {
      log(`Bounty thread deleted: "${thread.name}" — triggering sync...`, "discord");
      debounceBountySync();
    }
  });

  client.on("threadUpdate", async (oldThread, newThread) => {
    if (newThread.parentId === BOUNTY_CHANNEL_ID) {
      if (oldThread.archived !== newThread.archived || oldThread.locked !== newThread.locked) {
        log(`Bounty thread "${newThread.name}" state changed (archived: ${newThread.archived}, locked: ${newThread.locked}) — triggering sync...`, "discord");
        debounceBountySync();
      }
    }
  });

  client.on("error", (err) => {
    log(`Discord bot error: ${err.message}`, "discord");
  });

  try {
    await client.login(token);
  } catch (err: any) {
    log(`Discord bot login failed: ${err.message}`, "discord");
  }
}
