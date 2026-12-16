"use client";
import { useState } from "react";
import Image from "@/components/ui/site-image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ListExportButton } from "@/components/dashboard/ListExportButton";

type Application = { id: string; name: string; src: string; href: string; email: string; phone: string | null; message: string | null; mode: string; status: string; paymentId: string | null; orderId: string | null; createdAt: string };
const labels: Record<string, string> = { PENDING: "Awaiting approval", AWAITING_PAYMENT: "Payment incomplete", APPROVED: "Listed", REJECTED: "Rejected", HIDDEN: "Hidden" };
export function PartnerApplications({ applications, queueOnly = false, title = "Company applications", description = "Review requests and track companies joining through the homepage." }: { applications: Application[]; queueOnly?: boolean; title?: string; description?: string }) {
  const [filter, setFilter] = useState("ALL");
  const [busy, setBusy] = useState<string | null>(null);
  const router = useRouter();
  async function update(id: string, status: string) {
    setBusy(id);
    try {
      const response = await fetch(`/api/partners/applications/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      toast.success(status === "APPROVED" ? "Company approved and listed." : "Company updated.");
      router.refresh();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Unable to update company."); }
    finally { setBusy(null); }
  }
  const shown = applications.filter((item) => filter === "ALL" || (filter === "PAID" ? Boolean(item.paymentId) : filter === "PENDING" ? item.status === "PENDING" : item.status === "AWAITING_PAYMENT"));
  return <section className="mx-auto mb-10 max-w-5xl space-y-4">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div><h2 className="font-serif text-2xl font-bold text-[#023727]">{title}</h2><p className="mt-2 text-sm text-neutral-600">{description}</p></div>
      <ListExportButton dataset="partner_applications" label="Download List" filters={{ partnerFilter: filter }} hasActiveFilters={filter !== "ALL"} />
    </div>
    {!queueOnly && <div className="flex flex-wrap gap-2">{[["ALL", "All applications"], ["PAID", "Paid companies"], ["PENDING", "Requests to approve"], ["AWAITING_PAYMENT", "Incomplete payments"]].map(([value, label]) => <Button key={value} variant={filter === value ? "default" : "outline"} onClick={() => setFilter(value)} aria-pressed={filter === value}>{label}</Button>)}</div>}
    {!shown.length && <p className="rounded-xl border border-dashed p-6 text-sm text-neutral-500">No companies in this category yet.</p>}
    {shown.map((item) => <article key={item.id} className="rounded-xl border bg-white p-5">
      <div className="flex items-center gap-4"><Image src={item.src} alt={`${item.name} logo`} width={100} height={60} className="h-15 w-25 object-contain" /><div className="min-w-0"><h3 className="font-semibold">{item.name}</h3><a className="break-all text-sm underline" href={item.href} target="_blank" rel="noopener noreferrer">{item.href}</a></div></div>
      <div className="my-3 flex flex-wrap gap-2 text-xs"><span className="rounded-full bg-green-50 px-3 py-1">{item.paymentId ? "Paid · ₹1,100" : item.mode === "PAID" ? "Payment not completed" : "Partnership request"}</span><span className="rounded-full bg-neutral-100 px-3 py-1">{labels[item.status] || item.status}</span></div>
      <p className="break-all text-sm text-neutral-600">{item.email}{item.phone ? ` · ${item.phone}` : ""}</p>
      {item.message && <p className="mt-2 whitespace-pre-wrap text-sm">{item.message}</p>}
      <p className="mt-2 text-xs text-neutral-500">Applied {new Date(item.createdAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</p>
      {item.paymentId && <p className="mt-2 break-all text-xs text-neutral-500">Payment: {item.paymentId}</p>}
      {item.orderId && <p className="mt-1 break-all text-xs text-neutral-500">Order: {item.orderId}</p>}
      <div className="mt-4 flex gap-2">{item.mode === "REQUEST" && item.status === "PENDING" && <><Button disabled={busy !== null} onClick={() => update(item.id, "APPROVED")}>Approve & list</Button><Button variant="outline" disabled={busy !== null} onClick={() => update(item.id, "REJECTED")}>Reject</Button></>}{item.status === "APPROVED" && <Button variant="outline" disabled={busy !== null} onClick={() => update(item.id, "HIDDEN")}>Remove from homepage</Button>}</div>
    </article>)}
  </section>;
}
