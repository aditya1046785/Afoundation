export interface CampaignFormData {
  title: string;
  description: string;
  target: string;
  raised: string;
  image: string;
  category: string;
  isActive: boolean;
}

export const EMPTY_CAMPAIGN_FORM: CampaignFormData = {
  title: "",
  description: "",
  target: "",
  raised: "0",
  image: "",
  category: "",
  isActive: true,
};

/** Map a stored campaign record to stringified form fields for editing. */
export function toCampaignEditForm(found: {
  title: string;
  description: string;
  target: number | string;
  raised: number | string;
  image: string;
  category: string;
  isActive: boolean;
}): CampaignFormData {
  return {
    title: found.title,
    description: found.description,
    target: String(found.target),
    raised: String(found.raised),
    image: found.image,
    category: found.category,
    isActive: found.isActive,
  };
}

/** Find a campaign by ID from the unfiltered /api/crowdfunding list payload. */
export function findCampaignById<T extends { id: string }>(
  list: T[] | undefined,
  id: string | string[] | undefined,
): T | undefined {
  if (!list || !id) return undefined;
  const targetId = Array.isArray(id) ? id[0] : id;
  return list.find((c) => c.id === targetId);
}
