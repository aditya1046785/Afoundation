import { AuthProvider } from "@/components/providers/AuthProvider";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/dashboard/AdminSidebar";
import { AdminWorkspace } from "@/components/dashboard/AdminWorkspace";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { WorkspaceMotion } from "@/components/dashboard/WorkspaceMotion";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    const session = await auth();
    if (!session?.user) redirect("/login");
    if (!["SUPER_ADMIN", "ADMIN", "MANAGER"].includes(session.user.role)) {
        redirect("/member/dashboard");
    }

    return (
        <AuthProvider session={session}>
        <div className="workspace-theme flex h-screen bg-[#fcf9f4] font-normal overflow-hidden">
            <AdminSidebar role={session.user.role} />
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <DashboardHeader user={session.user} />
                <main className="flex-1 overflow-y-auto p-4 sm:p-6"><AdminWorkspace role={session.user.role}>{children}</AdminWorkspace></main>
                <WorkspaceMotion />
            </div>
        </div>
        </AuthProvider>
    );
}
