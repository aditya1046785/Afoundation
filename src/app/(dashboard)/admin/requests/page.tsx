import { auth } from "@/lib/auth";
import { MembersClient } from "@/components/dashboard/MembersClient";

export const metadata = { title: "Pending requests | Admin" };
export default async function PendingMembersPage() {
  const session = await auth();
  return <section className="mx-auto max-w-7xl space-y-5">
    <div><h1 className="font-serif text-2xl font-bold text-[#023727]">Member approvals</h1><p className="mt-1 text-sm text-neutral-500">Review active registrations waiting for approval. Approved and rejected registrations leave this queue.</p></div>
    <MembersClient pendingOnly canApprove={['ADMIN', 'SUPER_ADMIN'].includes(session?.user.role ?? '')} />
  </section>;
}
