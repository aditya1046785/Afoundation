import prisma from "@/lib/prisma";
import { generateCertificateNo, generateFoundationCertificateNo } from "@/lib/utils";

export async function prepareCertificateNumber(kind: "issued" | "download") {
    const count = await prisma.certificate.count();
    if (kind === "issued") return generateCertificateNo(count);
    return generateFoundationCertificateNo(count);
}
