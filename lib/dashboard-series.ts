export interface DailyDonation { day: Date; source: string; amount: number; count: number }
export interface DailyMembers { day: Date; isApproved: boolean; count: number }

/** Daily database aggregates keep chart payloads bounded as records grow. */
export function buildDashboardSeries(days: 30 | 90 | 365, start: Date, donations: DailyDonation[], members: DailyMembers[]) {
  const end = new Date(start.getTime() + days * 86400000);
  const step = days === 30 ? 1 : days === 90 ? 7 : 30;
  const series = Array.from({ length: Math.ceil(days / step) }, (_, i) => {
    const from = new Date(start.getTime() + i * step * 86400000);
    const until = new Date(
      Math.min(end.getTime(), from.getTime() + step * 86400000),
    );
    const fmt = (date: Date) =>
      date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      });
    return {
      label:
        step === 1
          ? fmt(from)
          : `${fmt(from)} – ${fmt(new Date(until.getTime() - 1))}`,
      donations: 0,
      approved: 0,
      pending: 0,
    };
  });
  for (const donation of donations) {
    series[
      Math.floor((donation.day.getTime() - start.getTime()) / (step * 86400000))
    ].donations += donation.amount;
  }
  for (const member of members) {
    series[
      Math.floor(
        (member.day.getTime() - start.getTime()) / (step * 86400000),
      )
    ][member.isApproved ? "approved" : "pending"] += member.count;
  }
  const sources = ["ONLINE", "OFFLINE", "MANUAL"].map((source) => ({
    label: source[0] + source.slice(1).toLowerCase(),
    value: donations
      .filter((d) => d.source === source)
      .reduce((sum, d) => sum + d.amount, 0),
  }));
  return {
    series,
    sources,
    periodDonations: donations.reduce((sum, d) => sum + d.amount, 0),
    donationCount: donations.reduce((sum, d) => sum + d.count, 0),
    newMembers: members.reduce((sum, m) => sum + m.count, 0),
  };
}
