"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { destinationForPath, workspacesForRole } from "./admin-navigation";

export function AdminWorkspace({ role, children }: { role: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const touch = useRef<{ x: number; y: number } | null>(null);
  const destination = destinationForPath(pathname, workspacesForRole(role));
  if (!destination || destination.group.items.length < 2) return <>{children}</>;
  const { group, item } = destination;
  const index = group.items.findIndex(tab => tab.href === item.href);
  const move = (offset: number) => { const next = group.items[index + offset]; if (next) router.push(next.href); };
  return <div className="mx-auto max-w-[1600px] space-y-6">
    <section className="rounded-2xl border border-[#dfe6da] bg-white p-4 shadow-sm sm:p-6"
      onTouchStart={event => { touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }}
      onTouchEnd={event => {
        if (!touch.current) return;
        const dx = event.changedTouches[0].clientX - touch.current.x;
        const dy = event.changedTouches[0].clientY - touch.current.y;
        if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 2) move(dx < 0 ? 1 : -1);
        touch.current = null;
      }} onTouchCancel={() => { touch.current = null; }}>
      <div className="flex items-start justify-between gap-4">
        <div><p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6b806e]">Admin workspace</p><h2 className="mt-1 font-serif text-2xl font-bold text-[#023727]">{group.label}</h2><p className="mt-2 text-sm text-neutral-500">{group.description}</p></div>
        <div className="flex shrink-0 gap-1"><button aria-label="Previous section" disabled={index === 0} onClick={() => move(-1)} className="rounded-lg border p-2 hover:bg-neutral-50 disabled:opacity-30"><ChevronLeft size={16} /></button><button aria-label="Next section" disabled={index === group.items.length - 1} onClick={() => move(1)} className="rounded-lg border p-2 hover:bg-neutral-50 disabled:opacity-30"><ChevronRight size={16} /></button></div>
      </div>
      <nav aria-label={`${group.label} sections`} className="mt-5 flex flex-wrap gap-2">
        {group.items.map(tab => <Link key={tab.href} href={tab.href} aria-current={tab.href === item.href ? 'page' : undefined} className={cn('rounded-xl px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700', tab.href === item.href ? 'bg-[#023727] text-white shadow-sm' : 'bg-[#f4f6f0] text-neutral-600 hover:bg-[#e9efdf]')}>{tab.label}</Link>)}
      </nav>
      <p className="mt-3 text-xs text-neutral-400">{index + 1} of {group.items.length} · Choose a section or swipe this header to switch.</p>
    </section>
    {children}
  </div>;
}
