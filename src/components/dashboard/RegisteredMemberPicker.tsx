"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { RegisteredMemberOption } from "@/schemas/id-cards";

type Props = {
    selectedMember: RegisteredMemberOption | null;
    onSelect: (member: RegisteredMemberOption | null) => void;
};

export function RegisteredMemberPicker({ selectedMember, onSelect }: Props) {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<RegisteredMemberOption[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (selectedMember) return;
        const timer = setTimeout(() => {
            setLoading(true);
            fetch(`/api/id-cards/members?q=${encodeURIComponent(query.trim())}`)
                .then((r) => r.json())
                .then((json) => { if (json.success && Array.isArray(json.data)) setResults(json.data); })
                .catch(() => setResults([]))
                .finally(() => setLoading(false));
        }, 200);
        return () => clearTimeout(timer);
    }, [query, selectedMember]);

    if (selectedMember) {
        return (
            <div className="space-y-1.5">
                <Label>Registered Member *</Label>
                <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2.5">
                    <div className="min-w-0">
                        <p className="flex items-center gap-1.5 truncate text-sm font-semibold text-emerald-950">
                            <Check className="h-4 w-4 shrink-0 text-emerald-700" />
                            {selectedMember.name}
                        </p>
                        <p className="truncate text-xs text-emerald-800/80">
                            {selectedMember.memberId} · {selectedMember.email}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => onSelect(null)}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-emerald-700 hover:bg-emerald-100"
                        aria-label="Change member"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            <Label htmlFor="cc-member-search">Registered Member *</Label>
            <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                    id="cc-member-search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search name, email or ID"
                    className="h-11 pl-9 text-base"
                />
            </div>
            <div className="max-h-44 overflow-y-auto rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
                {loading ? (
                    <div className="flex items-center justify-center py-4 text-xs text-slate-400">
                        <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />Loading...
                    </div>
                ) : results.length === 0 ? (
                    <p className="py-4 text-center text-xs text-slate-400">No approved members found</p>
                ) : (
                    results.map((m) => (
                        <button
                            key={m.id}
                            type="button"
                            onClick={() => onSelect(m)}
                            className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left hover:bg-slate-50 active:bg-slate-100"
                        >
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-slate-900">{m.name}</p>
                                <p className="truncate text-xs text-slate-500">{m.email}</p>
                            </div>
                            <span className="shrink-0 rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
                                {m.memberId}
                            </span>
                        </button>
                    ))
                )}
            </div>
        </div>
    );
}
