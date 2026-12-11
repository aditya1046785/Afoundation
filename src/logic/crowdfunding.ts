import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";

type SessionLike = { user?: { role: string } | null } | null;

export type CampaignInput = {
  title?: unknown;
  description?: unknown;
  target?: unknown;
  raised?: unknown;
  image?: unknown;
  category?: unknown;
  isActive?: unknown;
};

export function isCrowdfundingAdmin(session: SessionLike): boolean {
  return Boolean(session?.user && ["SUPER_ADMIN", "ADMIN"].includes(session.user.role));
}

export function hasRequiredCampaignFields(input: CampaignInput): boolean {
  return Boolean(input.title && input.description && input.target && input.image && input.category);
}

export function toWriteData(input: CampaignInput, options: { mode: "create" }): Prisma.CrowdfundingCampaignCreateInput;
export function toWriteData(input: CampaignInput, options: { mode: "update" }): Prisma.CrowdfundingCampaignUpdateInput;
export function toWriteData(
  input: CampaignInput,
  options: { mode: "create" | "update" },
): Prisma.CrowdfundingCampaignCreateInput | Prisma.CrowdfundingCampaignUpdateInput {
  if (options.mode === "create") {
    return {
      title: input.title as string,
      description: input.description as string,
      target: Number(input.target),
      raised: Number(input.raised) || 0,
      image: input.image as string,
      category: input.category as string,
      isActive: (input.isActive as boolean | undefined) ?? true,
    };
  }
  // Only pick valid Prisma schema fields — prevents rejection from extra keys like createdAt/updatedAt
  const data: Prisma.CrowdfundingCampaignUpdateInput = {};
  if (input.title !== undefined) data.title = String(input.title);
  if (input.description !== undefined) data.description = String(input.description);
  if (input.target !== undefined) data.target = Number(input.target);
  if (input.raised !== undefined) data.raised = Number(input.raised);
  if (input.image !== undefined) data.image = String(input.image);
  if (input.category !== undefined) data.category = String(input.category);
  if (input.isActive !== undefined) data.isActive = Boolean(input.isActive);
  return data;
}

export async function listCampaigns() {
  return prisma.crowdfundingCampaign.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function createCampaign(input: CampaignInput) {
  return prisma.crowdfundingCampaign.create({
    data: toWriteData(input, { mode: "create" }),
  });
}

export async function updateCampaign(id: string, input: CampaignInput) {
  return prisma.crowdfundingCampaign.update({
    where: { id },
    data: toWriteData(input, { mode: "update" }),
  });
}

export async function deleteCampaign(id: string) {
  await prisma.crowdfundingCampaign.delete({ where: { id } });
}
