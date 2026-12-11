import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { getAllSiteSettings } from "@/lib/site-settings";
import type { OpenEventOptions, QueryDb } from "@/types/logic";

const PUBLIC_LAYOUT_SETTING_RE =
    /^(navbar_|footer_|site_name$|contact_|address_|facebook_url$|instagram_url$|twitter_url$|linkedin_url$|youtube_url$|registration_number$|whatsapp_number$)/;

export function openEventWhere(options: OpenEventOptions): Prisma.EventWhereInput {
    if (options.allowNullEndDate) {
        return { isPublished: true, OR: [
            { endDate: { gt: options.now } },
            { endDate: null, date: { gte: options.now } },
        ] };
    }
    return { isPublished: true, endDate: { gt: options.now } };
}

export function findOpenEvents<T extends Prisma.EventFindManyArgs>(
    db: Pick<QueryDb, "event">, options: OpenEventOptions,
    query: T & Prisma.SelectSubset<T, Prisma.EventFindManyArgs>,
) {
    return db.event.findMany<T>({ ...(query as T), where: { ...query.where, ...openEventWhere(options) } } as Prisma.SelectSubset<T, Prisma.EventFindManyArgs>);
}

export function findOpenEvent(db: Pick<QueryDb, "event">, id: string, now = new Date()) {
    return db.event.findFirst({ where: { id, ...openEventWhere({ now, allowNullEndDate: false }) } });
}

/** Load filtered public layout settings and serialized active popup events. */
export async function getPublicLayoutData(db: Pick<QueryDb, "event"> = prisma, now = new Date()) {
    const [settings, activeEvents] = await Promise.all([
        getAllSiteSettings(),
        findOpenEvents(db, { now, allowNullEndDate: false }, {
            orderBy: { date: "asc" },
            select: { id: true, title: true, description: true, image: true, date: true, endDate: true, minimumDonation: true },
        }),
    ]);
    const events = activeEvents.map((event) => ({
        ...event,
        date: event.date.toISOString(),
        endDate: event.endDate!.toISOString(),
    }));
    const displaySettings = Object.fromEntries(
        Object.entries(settings).filter(([key]) => PUBLIC_LAYOUT_SETTING_RE.test(key)),
    );
    return { events, displaySettings };
}

/** Load upcoming events (with legacy null-endDate fallback) and last 12 past events. */
export async function getPublicEventsPageData(db: Pick<QueryDb, "event"> = prisma, now = new Date()) {
    const [upcoming, past] = await Promise.all([
        findOpenEvents(db, { now, allowNullEndDate: true }, { orderBy: { date: "asc" } }),
        db.event.findMany({
            where: { isPublished: true, OR: [{ endDate: { lte: now } }, { endDate: null, date: { lt: now } }] },
            orderBy: { date: "desc" },
            take: 12,
        }),
    ]);
    return { now, upcoming, past };
}

/** Load optional open event target and donation settings for /donate. */
export async function getPublicDonatePageData(
    eventId?: string,
    db: Pick<QueryDb, "event"> = prisma,
    now = new Date(),
) {
    const [event, settings] = await Promise.all([
        eventId
            ? db.event.findFirst({
                where: { id: eventId, ...openEventWhere({ now, allowNullEndDate: false }) },
                select: { id: true, title: true, minimumDonation: true },
            })
            : Promise.resolve(null),
        getAllSiteSettings(),
    ]);
    const presetAmounts = (settings.donate_amounts || "500,1000,2000,5000,10000").split(",").map(Number);
    const purposes = (settings.donate_purposes || "General Fund").split(",");
    return { event, settings, presetAmounts, purposes };
}
