import { PartnerApplications } from "@/components/dashboard/PartnerApplications";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PartnersEditor } from "@/components/dashboard/PartnersEditor";
import { getAdminPartnersPageData } from "@/logic/partners";

export const dynamic = "force-dynamic";
export const metadata = { title: "Companies & Partners | Admin" };

export default async function PartnersPage() {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) redirect("/admin");
  const { partners, applications } = await getAdminPartnersPageData();
  return <><PartnerApplications applications={applications} /><PartnersEditor initialPartners={partners} /></>;
}
