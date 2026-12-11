import { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getAdminOverviewData } from "@/logic/admin-overview";
import { AdminOverview } from "@/src/components/dashboard/overview/AdminOverview";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Admin Dashboard | Nirashray Foundation",
};

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN", "MANAGER"].includes(session.user.role)) {
    redirect("/login");
  }

  const params = await searchParams;
  const data = await getAdminOverviewData({
    range: params.range,
    userName: session.user.name,
    userRole: session.user.role,
  });

  return <AdminOverview key={data.days} data={data} />;
}
