import assert from 'node:assert/strict';
import test from 'node:test';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { adminWorkspaces, destinationForPath, workspacesForRole } from '../src/components/dashboard/admin-navigation';

test('every existing admin page belongs to a workspace', () => {
  const root = join(process.cwd(), 'src/app/(dashboard)/admin');
  function visit(directory: string, route: string) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (entry.isDirectory()) visit(join(directory, entry.name), `${route}/${entry.name}`);
      else if (entry.name === 'page.tsx') assert.ok(destinationForPath(route), `Missing workspace for ${route}`);
    }
  }
  visit(root, '/admin');
  assert.equal(adminWorkspaces.length, 8);
});

test('nested routes choose their most specific destination', () => {
  assert.equal(destinationForPath('/admin/id-cards/offline')?.item.label, 'Offline ID cards');
  assert.equal(destinationForPath('/admin/requests/companies')?.item.label, 'Company requests');
  assert.equal(destinationForPath('/admin/crowdfunding/example/edit')?.group.id, 'fundraising');
  assert.equal(destinationForPath('/admin/website-content/home')?.group.id, 'content');
  assert.equal(destinationForPath('/admin')?.group.id, 'overview');
  assert.equal(destinationForPath('/administrator'), undefined);
});

test('manager navigation excludes restricted destinations', () => {
  const manager = workspacesForRole('MANAGER');
  assert.ok(manager.every(group => group.items.length > 0));
  assert.ok(manager.flatMap(group => group.items).every(item => !item.adminOnly));
  assert.equal(destinationForPath('/admin/partners', manager), undefined);
  assert.equal(manager.find(group => group.id === 'requests')?.items.length, 1);
  for (const role of ['ADMIN', 'SUPER_ADMIN']) assert.equal(workspacesForRole(role).length, 8);
});
