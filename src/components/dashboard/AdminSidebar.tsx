"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, Users, Heart, Files, Inbox, Globe, MessagesSquare, Settings, Menu, PanelLeftClose, PanelLeftOpen, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { destinationForPath, workspacesForRole } from "./admin-navigation";

const icons = [LayoutDashboard, Inbox, Users, Heart, Files, Globe, MessagesSquare, Settings];
export function AdminSidebar({ role }: { role: string }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const groups = workspacesForRole(role);
  const active = destinationForPath(pathname, groups)?.group.id;
  const content = (compact: boolean) => <div className="flex h-full flex-col bg-[#023727] text-white">
    <Link href="/admin" onClick={() => setMobileOpen(false)} className={cn('flex items-center gap-3 border-b border-white/10 p-6', compact && 'px-4')} aria-label="Nirashray admin overview">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/10"><Heart size={20} className="text-amber-200" /></span>
      {!compact && <span><span className="block font-serif text-xl font-bold">Nirashray</span><span className="text-[10px] uppercase tracking-[0.2em] text-emerald-100/60">Admin workspace</span></span>}
    </Link>
    <nav aria-label="Admin workspaces" className="flex-1 space-y-2 overflow-y-auto px-3 py-6">
      {!compact && <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-100/50">Workspace</p>}
      {groups.map((group, index) => {
        const Icon = icons[index];
        const selected = active === group.id;
        return <Link key={group.id} href={group.items[0].href} onClick={() => setMobileOpen(false)} aria-current={selected ? 'page' : undefined} title={compact ? group.label : undefined}
          className={cn('flex min-h-12 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200', selected ? 'bg-[#e9f0da] text-[#023727] shadow-sm' : 'text-emerald-50/75 hover:bg-white/10 hover:text-white', compact && 'justify-center')}>
          <Icon size={19} className="shrink-0" />{!compact && <><span className="flex-1">{group.label}</span>{selected && <span className="h-1.5 w-1.5 rounded-full bg-[#023727]" />}</>}
        </Link>;
      })}
    </nav>
    <div className="space-y-3 border-t border-white/10 p-3">
      <Link href="/" title="View website" className="flex items-center justify-center gap-2 rounded-xl p-3 text-xs text-emerald-50/70 hover:bg-white/10"><ArrowUpRight size={16} />{!compact && 'View website'}</Link>
      <button onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} className="hidden w-full items-center justify-center gap-2 rounded-xl p-3 text-xs text-emerald-50/70 hover:bg-white/10 md:flex">{compact ? <PanelLeftOpen size={16} /> : <><PanelLeftClose size={16} />Collapse sidebar</>}</button>
    </div>
  </div>;
  return <>
    <div className="md:hidden"><Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
      <SheetTrigger asChild><button aria-label="Open admin navigation" className="absolute left-3 top-[18px] z-50 rounded-xl bg-[#023727] p-2 text-white"><Menu size={20} /></button></SheetTrigger>
      <SheetContent side="left" className="w-[280px] border-0 bg-[#023727] p-0"><SheetTitle className="sr-only">Admin navigation</SheetTitle><SheetDescription className="sr-only">Choose a workspace to manage your foundation.</SheetDescription>{content(false)}</SheetContent>
    </Sheet></div>
    <aside className={cn('hidden h-full shrink-0 overflow-hidden border-r border-white/10 md:block', collapsed ? 'w-20' : 'w-64')}>{content(collapsed)}</aside>
  </>;
}
