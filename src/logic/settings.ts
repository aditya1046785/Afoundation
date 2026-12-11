import prisma from "@/lib/prisma";
import { bulkUpdateSiteSettings } from "@/lib/site-settings";

type SessionLike = { user?: { role: string } | null } | null;

export function isSettingsAdmin(session: SessionLike): boolean {
  return Boolean(session?.user && ["SUPER_ADMIN", "ADMIN"].includes(session.user.role));
}

export async function readFreshSiteSettings(input: { keys?: string | null; prefix?: string | null }) {
  let settings;
  if (input.keys) {
    const keyList = input.keys.split(",");
    settings = await prisma.siteSettings.findMany({ where: { key: { in: keyList } } });
  } else if (input.prefix) {
    settings = await prisma.siteSettings.findMany({ where: { key: { startsWith: input.prefix } } });
  } else {
    settings = await prisma.siteSettings.findMany({ orderBy: { key: "asc" } });
  }
  const result: Record<string, string> = {};
  for (const setting of settings) {
    result[setting.key] = setting.value;
  }
  return result;
}

export async function saveSiteSettings(settings: Record<string, string>) {
  await bulkUpdateSiteSettings(settings);
}
