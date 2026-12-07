import { cache } from "react";
import { unstable_cache, revalidateTag } from "next/cache";
import { revalidatePublicContent } from "@/lib/public-cache";
import prisma from "@/lib/prisma";

/**
 * Get all site settings as a key-value map
 */
export const getAllSiteSettings = cache(unstable_cache(async (): Promise<Record<string, string>> => {
    const settings = await prisma.siteSettings.findMany({ select: { key: true, value: true } });
    return settings.reduce(
        (acc: Record<string, string>, setting: { key: string; value: string }) => {
            acc[setting.key] = setting.value;
            return acc;
        },
        {} as Record<string, string>
    );
}, ["site-settings"], { revalidate: 60, tags: ["site-settings"] }));

/**
 * Get a single site setting by key
 */
export async function getSiteSetting(key: string, fallback = ""): Promise<string> {
    const settings = await getAllSiteSettings();
    return settings[key] ?? fallback;
}

/**
 * Get multiple site settings by keys
 */
export async function getSiteSettings(keys: string[]): Promise<Record<string, string>> {
    const settings = await getAllSiteSettings();
    return Object.fromEntries(keys.map((key) => [key, settings[key] ?? ""]));
}

/**
 * Update a site setting
 */
export async function updateSiteSetting(key: string, value: string): Promise<void> {
    await prisma.siteSettings.upsert({
        where: { key },
        update: { value },
        create: { key, value },
    });
    revalidateTag("site-settings", { expire: 0 });
    revalidatePublicContent();
}

/**
 * Bulk update site settings
 */
export async function bulkUpdateSiteSettings(settings: Record<string, string>): Promise<void> {
    const operations = Object.entries(settings).map(([key, value]) =>
        prisma.siteSettings.upsert({
            where: { key },
            update: { value },
            create: { key, value },
        })
    );
    await prisma.$transaction(operations);
    revalidateTag("site-settings", { expire: 0 });
    revalidatePublicContent();
}
