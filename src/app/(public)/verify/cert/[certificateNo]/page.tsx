import { redirect } from "next/navigation";

export default async function LegacyCertificateVerification({ params }: { params: Promise<{ certificateNo: string }> }) {
    const { certificateNo } = await params;
    redirect(`/verify?type=certificate&ref=${encodeURIComponent(certificateNo)}`);
}
