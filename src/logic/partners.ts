import { revalidatePath } from "next/cache";
import { PARTNERS_SETTING_KEY, parsePartners, type Partner } from "@/lib/partners";
import { getAllSiteSettings, getSiteSetting, updateSiteSetting } from "@/lib/site-settings";
import prisma from "@/lib/prisma";

export function invalidatePartnerListings() {
  revalidatePath("/");
  revalidatePath("/admin/partners");
}

export async function saveCuratedPartners(partners: Partner[]) {
  await updateSiteSetting(PARTNERS_SETTING_KEY, JSON.stringify(partners));
  invalidatePartnerListings();
}

/** Load homepage settings, visible team preview (limit 8) and curated + approved partners. */
export async function getHomepageData() {
  const [settings, teamMembers, approvedPartners] = await Promise.all([
    getAllSiteSettings(),
    prisma.teamMember.findMany({
      where: { isVisible: true },
      orderBy: [{ displayOrder: "asc" }],
      take: 8,
    }),
    prisma.partnerApplication.findMany({
      where: { status: "APPROVED" },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, src: true, href: true },
    }),
  ]);
  const displaySettings = Object.fromEntries(
    Object.entries(settings).filter(([key]) =>
      /^(team_section_|testimonials_|testimonial[1-3]_)/.test(key),
    ),
  );
  const partners = [...parsePartners(settings[PARTNERS_SETTING_KEY]), ...approvedPartners];
  return { displaySettings, teamMembers, partners };
}

/** Load curated partners and serialized partner applications for /admin/partners. */
export async function getAdminPartnersPageData() {
  const [rawPartners, rawApplications] = await Promise.all([
    getSiteSetting(PARTNERS_SETTING_KEY),
    prisma.partnerApplication.findMany({ orderBy: { createdAt: "desc" } }),
  ]);
  return {
    partners: parsePartners(rawPartners),
    applications: rawApplications.map((item) => ({
      ...item,
      createdAt: item.createdAt.toISOString(),
    })),
  };
}
