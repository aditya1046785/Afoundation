export interface AdminDestination { label: string; href: string; adminOnly?: boolean }
export interface AdminWorkspace { id: string; label: string; description: string; items: AdminDestination[] }
export const adminWorkspaces: AdminWorkspace[] = [
  { id: 'overview', label: 'Overview', description: 'Your foundation at a glance.', items: [{ label: 'Overview', href: '/admin' }] },
  { id: 'requests', label: 'Pending requests', description: 'Review registrations, company requests and payment follow-ups in one place.', items: [
    { label: 'Member approvals', href: '/admin/requests' },
    { label: 'Company requests', href: '/admin/requests/companies', adminOnly: true },
    { label: 'Incomplete payments', href: '/admin/requests/payments', adminOnly: true },
  ] },
  { id: 'people', label: 'People & partners', description: 'Manage your community and the people behind your foundation.', items: [
    { label: 'Members', href: '/admin/members' }, { label: 'Companies & partners', href: '/admin/partners', adminOnly: true }, { label: 'Team', href: '/admin/team' },
  ] },
  { id: 'fundraising', label: 'Fundraising', description: 'Track contributions, income & expenditure, campaigns and referrals.', items: [
    { label: 'Donations', href: '/admin/donations' }, { label: 'Income & Expenses', href: '/admin/ledger' }, { label: 'Crowdfunding', href: '/admin/crowdfunding' }, { label: 'Referrals', href: '/admin/referrals' },
  ] },
  { id: 'documents', label: 'Documents', description: 'Issue and manage receipts, certificates and member identification.', items: [
    { label: 'Receipts', href: '/admin/receipts' }, { label: 'Certificates', href: '/admin/certificates' }, { label: 'ID cards', href: '/admin/id-cards' }, { label: 'Offline ID cards', href: '/admin/id-cards/offline', adminOnly: true },
  ] },
  { id: 'content', label: 'Content & website', description: 'Publish stories, events and resources, and keep your website up to date.', items: [
    { label: 'Events', href: '/admin/events' }, { label: 'Blog', href: '/admin/blog' }, { label: 'Gallery', href: '/admin/gallery' }, { label: 'Downloads', href: '/admin/downloads' }, { label: 'Website CMS', href: '/admin/website-content' },
  ] },
  { id: 'communications', label: 'Communications', description: 'Stay connected through messages, live conversations and announcements.', items: [
    { label: 'Messages', href: '/admin/messages' }, { label: 'Live chat', href: '/admin/live-chat' }, { label: 'Announcements', href: '/admin/announcements' },
  ] },
  { id: 'settings', label: 'Settings', description: 'Manage workspace preferences.', items: [{ label: 'Settings', href: '/admin/settings', adminOnly: true }] },
];
export function workspacesForRole(role: string) {
  return adminWorkspaces.map(group => ({ ...group, items: group.items.filter(item => !item.adminOnly || ['ADMIN', 'SUPER_ADMIN'].includes(role)) })).filter(group => group.items.length);
}
export function destinationForPath(pathname: string, groups = adminWorkspaces) {
  return groups.flatMap(group => group.items.map(item => ({ group, item })))
    .filter(({ item }) => pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href + '/')))
    .sort((a, b) => b.item.href.length - a.item.href.length)[0];
}
