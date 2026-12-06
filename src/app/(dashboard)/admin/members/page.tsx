export const dynamic = "force-dynamic";
import { auth } from "@/lib/auth";
import { Metadata } from "next";
import { MembersClient } from "@/components/dashboard/MembersClient";

export const metadata: Metadata = { title: "Members | Admin Dashboard" };

export default async function MembersPage() {
    const session = await auth();
    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            <div>
                <h1 className="font-serif text-2xl font-bold text-brand-neutral-900">Members</h1>
                <p className="text-brand-neutral-500 text-sm mt-1">Manage member registrations and approvals</p>
            </div>
            <MembersClient canApprove={["ADMIN", "SUPER_ADMIN"].includes(session?.user.role ?? "")} />
        </div>
    );
}
