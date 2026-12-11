export interface OverviewPoint {
  label: string;
  donations: number;
  approved: number;
  pending: number;
}

export interface OverviewCampaign {
  id: string;
  title: string;
  raised: number;
  target: number;
  category: string;
}

export interface OverviewEvent {
  id: string;
  title: string;
  date: string;
  venue: string;
  registrations: number;
}

export interface OverviewRecentMember {
  id: string;
  name: string;
  memberId: string;
  approved: boolean;
}

export interface OverviewRecentDonation {
  id: string;
  donorName: string;
  amount: number;
  paidAt: string | null;
}

export interface OverviewData {
  days: number;
  name: string;
  updatedAt: string;
  approved: number;
  pending: number;
  totalDonations: number;
  certificates: number;
  unread: number;
  partners: number | null;
  periodDonations: number;
  donationCount: number;
  previousDonations: number;
  newMembers: number;
  previousMembers: number;
  series: OverviewPoint[];
  sources: { label: string; value: number }[];
  campaigns: OverviewCampaign[];
  events: OverviewEvent[];
  recentMembers: OverviewRecentMember[];
  recentDonations: OverviewRecentDonation[];
  autopay: number;
  referrals: number;
}
