import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import { PartnerApplications } from "./PartnerApplications";

export async function CompanyRequestQueue({ payments = false }: { payments?: boolean }) {
  const session = await auth();
  if (!session?.user || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) redirect('/admin/requests');
  const applications = await prisma.partnerApplication.findMany({
    where: { status: payments ? 'AWAITING_PAYMENT' : 'PENDING' },
    orderBy: { createdAt: 'asc' },
  });
  return <PartnerApplications queueOnly title={payments ? 'Incomplete company payments' : 'Company requests'}
    description={payments ? 'These applications are waiting for payment, not approval. Use the contact details to follow up; listing follows successful payment verification.' : 'Review partnership requests submitted without payment. Approve a company to list it on the homepage, or reject the request.'}
    applications={applications.map(item => ({ ...item, createdAt: item.createdAt.toISOString() }))} />;
}
