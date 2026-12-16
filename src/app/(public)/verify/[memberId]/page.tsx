import { redirect } from "next/navigation";

export default async function LegacyCardVerification({ params }: { params: Promise<{ memberId: string }> }) {
    const { memberId } = await params;
    redirect(`/verify?type=card&ref=${encodeURIComponent(memberId)}`);
}
