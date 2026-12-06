type Registration = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  createdAt: Date;
};
type EventDonation = {
  id: string;
  donorName: string;
  donorEmail: string;
  donorPhone: string | null;
  amount: number;
  paidAt: Date | null;
  createdAt: Date;
};

/** Derive attendance from confirmed payments, so retries cannot duplicate a registration. */
export function eventParticipants(
  registrations: Registration[],
  donations: EventDonation[],
) {
  type Paid = Registration & {
    amount: number;
    emails: Set<string>;
    phones: Set<string>;
  };
  let groups: Paid[] = [];
  for (const d of donations) {
    const email = d.donorEmail.trim().toLowerCase();
    const phone = d.donorPhone?.trim() || null;
    const matches = groups.filter(
      (p) => p.emails.has(email) || (!!phone && p.phones.has(phone)),
    );
    const person: Paid = {
      id: d.id,
      name: d.donorName,
      email,
      phone,
      amount: d.amount,
      createdAt: d.paidAt || d.createdAt,
      emails: new Set([email]),
      phones: new Set(phone ? [phone] : []),
    };
    for (const match of matches) {
      person.amount += match.amount;
      match.emails.forEach((value) => person.emails.add(value));
      match.phones.forEach((value) => person.phones.add(value));
      person.phone ||= match.phone;
    }
    groups = groups.filter((p) => !matches.includes(p));
    groups.push(person);
  }
  const unpaid = registrations.filter(
    (r) =>
      !groups.some(
        (p) =>
          (!!r.email && p.emails.has(r.email.trim().toLowerCase())) ||
          (!!r.phone && p.phones.has(r.phone.trim())),
      ),
  );
  const paid = groups.map((p) => ({
    id: p.id,
    name: p.name,
    email: p.email,
    phone: p.phone,
    amount: p.amount,
    createdAt: p.createdAt,
  }));
  return { paid, unpaid };
}
