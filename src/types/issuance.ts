import type { CertificateInput, GenerateCertificateInput } from "@/lib/validations";

export type IssuanceResult = { body: Record<string, unknown>; status?: number };
export type CertificateIssueInput = CertificateInput;
export type CertificateDownloadInput = GenerateCertificateInput;
export type CardIssueInput = {
    userId: string;
    isAdmin: boolean;
    body?: Record<string, unknown>;
};
export type IssuanceListInput = {
    userId: string;
    role: string;
    memberId: string;
};
