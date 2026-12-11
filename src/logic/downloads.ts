import type { Prisma } from "@prisma/client";
import { revalidatePublicContent } from "@/lib/public-cache";
import type { DownloadDocumentInput } from "@/lib/validations";
import prisma from "@/lib/prisma";

type SessionLike = { user?: { role: string } | null } | null;

export function isDownloadsAdmin(session: SessionLike): boolean {
  return Boolean(session?.user && ["SUPER_ADMIN", "ADMIN"].includes(session.user.role));
}

export async function listDownloadDocuments(input: { adminMode: boolean; category?: string }) {
  const where: Prisma.DownloadDocumentWhereInput = {};
  if (!input.adminMode) {
    where.isVisible = true;
  }
  if (input.category) {
    where.category = input.category as Prisma.DownloadDocumentWhereInput["category"];
  }
  return prisma.downloadDocument.findMany({
    where,
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
  });
}

export async function createDownloadDocument(input: DownloadDocumentInput) {
  const doc = await prisma.downloadDocument.create({ data: input });
  revalidatePublicContent();
  return doc;
}

export async function updateDownloadDocument(id: string, data: Prisma.DownloadDocumentUpdateInput) {
  const doc = await prisma.downloadDocument.update({ where: { id }, data });
  revalidatePublicContent();
  return doc;
}

export async function deleteDownloadDocument(id: string) {
  await prisma.downloadDocument.delete({ where: { id } });
  revalidatePublicContent();
}

export async function incrementDownloadCount(id: string) {
  return prisma.downloadDocument.update({
    where: { id },
    data: { downloadCount: { increment: 1 } },
  });
}

/** Load visible download documents ordered by category and displayOrder for /downloads. */
export async function getPublicDownloadsPageData() {
  const documents = await prisma.downloadDocument.findMany({
    where: { isVisible: true },
    orderBy: [{ category: "asc" }, { displayOrder: "asc" }],
  });
  const categories = [...new Set(documents.map((d) => d.category))];
  return { documents, categories };
}
