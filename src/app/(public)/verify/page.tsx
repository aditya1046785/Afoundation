import type { Metadata } from "next";
import { VerificationForm } from "@/components/public/VerificationForm";

export const metadata: Metadata = { title: "Verify a document", description: "Check an official Nirashray Foundation ID card, certificate or receipt." };

type Parameters = { type?: string; ref?: string };

export default async function VerifyPage({ searchParams }: { searchParams: Promise<Parameters> }) {
    const params = await searchParams;
    return <VerificationForm initialType={params.type || "card"} initialReference={params.ref || ""} />;
}
