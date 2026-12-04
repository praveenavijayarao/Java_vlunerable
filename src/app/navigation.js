/** Shared navigation metadata used by the sidebar, topbar and document title. */

export const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: 'gauge', end: true },
  { to: '/findings', label: 'Findings', icon: 'bug' },
  { to: '/assets', label: 'Assets', icon: 'server' },
  { to: '/scans', label: 'Scans', icon: 'radar' },
];

export function pageTitle(pathname) {
  const match = NAV_ITEMS.find((item) => (item.end ? pathname === item.to : pathname.startsWith(item.to)));
  return match ? match.label : 'Not found';
}
