import prisma from "@/lib/prisma";
import { findOpenEvent } from "@/logic/events";
import type { DonationOrderInput, DonationTarget } from "@/types/donations";

export async function getDonationTarget(input: DonationOrderInput): Promise<DonationTarget> {
    let target: DonationTarget = { meta: null, purpose: input.purpose };
    if (input.donationType === "crowdfunding" && input.crowdfundingCampaignId) {
        target = await getCampaignTarget(input);
        if (target.error) return target;
    }
    if (!input.eventId) return target;
    if (input.donationType === "crowdfunding") return { meta: null, error: "Choose an event or a campaign" };
    const event = await findOpenEvent(prisma, input.eventId);
    if (!event) return { meta: null, error: "This event is no longer accepting donations" };
    if (input.amount < event.minimumDonation) return { meta: null, error: `Minimum donation for this event is ₹${event.minimumDonation}` };
    return { meta: null, purpose: event.title };
}

async function getCampaignTarget(input: DonationOrderInput): Promise<DonationTarget> {
    const campaign = await prisma.crowdfundingCampaign.findFirst({
        where: { id: input.crowdfundingCampaignId, isActive: true }, select: { id: true, title: true },
    });
    if (!campaign) return { meta: null, error: "Selected crowdfunding campaign is not available" };
    const campaignTitle = input.crowdfundingCampaignTitle?.trim() || campaign.title;
    return {
        meta: { donationType: "crowdfunding", crowdfundingCampaignId: campaign.id, crowdfundingCampaignTitle: campaignTitle },
        purpose: `Crowdfunding - ${campaignTitle}`,
    };
}
