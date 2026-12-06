import prisma from "@/lib/prisma";
import { PartnerApplications } from "@/components/dashboard/PartnerApplications";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getSiteSetting } from "@/lib/site-settings";
import { PARTNERS_SETTING_KEY, parsePartners } from "@/lib/partners";
import { PartnersEditor } from "@/components/dashboard/PartnersEditor";

export const dynamic = "force-dynamic";
export const metadata = { title: "Companies & Partners | Admin" };

export default async function PartnersPage() {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) redirect("/admin");
  const partners = parsePartners(await getSiteSetting(PARTNERS_SETTING_KEY));
  const applications = await prisma.partnerApplication.findMany({ orderBy: { createdAt: "desc" } });
  return <><PartnerApplications applications={applications.map((item) => ({ ...item, createdAt: item.createdAt.toISOString() }))} /><PartnersEditor initialPartners={partners} /></>;
}
