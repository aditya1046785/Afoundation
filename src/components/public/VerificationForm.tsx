"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ShieldCheck, ScanLine, FileCheck2 } from "lucide-react";
import type { VerificationResult } from "@/logic/public-verification";

type Props = { initialType: string; initialReference: string };
type ResponseBody = { result?: VerificationResult | null; error?: string };

export function VerificationForm({ initialType, initialReference }: Props) {
    const [type, setType] = useState(["card", "certificate", "receipt"].includes(initialType) ? initialType : "card");
    const [reference, setReference] = useState(initialReference);
    const [email, setEmail] = useState("");
    const [result, setResult] = useState<VerificationResult | null>(null);
    const [checked, setChecked] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [checkedAt, setCheckedAt] = useState("");

    async function checkDocument(documentType: string, documentReference: string, donorEmail: string, signal?: AbortSignal) {
        setLoading(true);
        setChecked(false);
        setError("");
        try {
            const response = await fetch("/api/public/verify", { method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ type: documentType, reference: documentReference, email: donorEmail }), signal });
            const body = await response.json() as ResponseBody;
            if (!response.ok) throw new Error(body.error || "Verification is temporarily unavailable");
            if (signal?.aborted) return;
            setResult(body.result || null);
            setCheckedAt(new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }));
            setChecked(true);
        } catch (cause) {
            if (signal?.aborted) return;
            setError(cause instanceof Error ? cause.message : "Verification is temporarily unavailable");
        } finally {
            if (!signal?.aborted) setLoading(false);
        }
    }

    useEffect(() => {
        if (!initialReference || type === "receipt") return;
        const controller = new AbortController();
        void checkDocument(type, initialReference, "", controller.signal);
        return () => controller.abort();
        // Initial QR links are checked once when the page opens.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialReference]);

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        void checkDocument(type, reference, email);
    }

    const labels = { verified: "Verified", expired: "Expired", revoked: "No longer valid" };
    return <div className="min-h-screen bg-[#fcf9f4] px-5 pb-24 pt-36 text-[#21342b]">
        <div className="mx-auto max-w-3xl">
            <div className="text-center">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-800"><ShieldCheck size={32} /></div>
                <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-800">Nirashray Foundation</p>
                <h1 className="font-serif text-4xl font-bold md:text-5xl">Verify an official document</h1>
                <p className="mx-auto mt-5 max-w-xl text-lg text-[#65736b]">Check an ID card, certificate or payment receipt against our records.</p>
            </div>
            <form onSubmit={submit} className="mt-12 rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-xl shadow-emerald-950/5 md:p-9">
                <label htmlFor="type" className="mb-2 block font-semibold">Document type</label>
                <select id="type" value={type} onChange={(event) => setType(event.target.value)} className="mb-6 w-full rounded-xl border border-gray-300 bg-white px-4 py-3">
                    <option value="card">ID card</option><option value="certificate">Certificate</option><option value="receipt">Payment receipt</option>
                </select>
                <label htmlFor="ref" className="mb-2 block font-semibold">Document number or verification code</label>
                <input id="ref" value={reference} onChange={(event) => setReference(event.target.value)} required maxLength={100} placeholder="Enter the number printed on the document" className="w-full rounded-xl border border-gray-300 px-4 py-3" />
                {type === "receipt" && <><label htmlFor="email" className="mb-2 mt-6 block font-semibold">Donor email</label>
                    <input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="Email used for the donation" className="w-full rounded-xl border border-gray-300 px-4 py-3" /></>}
                <p className="mt-3 text-sm text-gray-500">You can also scan a QR code printed on an issued ID card or certificate with your phone camera.</p>
                <button disabled={loading} className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-6 py-3 font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"><ScanLine size={20} /> {loading ? "Checking…" : "Verify document"}</button>
            </form>
            {error && <p role="alert" className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900">{error}</p>}
            {checked && <section aria-live="polite" className={`mt-8 rounded-3xl border bg-white p-7 shadow-sm ${result?.status === "verified" ? "border-emerald-300" : "border-amber-300"}`}>
                <div className="flex items-center gap-3"><FileCheck2 className={result?.status === "verified" ? "text-emerald-700" : "text-amber-700"} />
                    <h2 className="font-serif text-2xl font-bold">{result ? labels[result.status] : "Unable to verify"}</h2></div>
                {result ? <><p className="mt-2 text-gray-600">{result.kind} · {result.number}</p>
                    <dl className="mt-6 divide-y divide-gray-100 border-t border-gray-100">{result.details.map((detail) => <div key={detail.label} className="flex justify-between gap-4 py-3"><dt className="text-gray-500">{detail.label}</dt><dd className="text-right font-medium">{detail.value}</dd></div>)}</dl>
                    <p className="mt-5 text-sm text-gray-500">Checked against official records at {checkedAt} IST.</p></>
                    : <p className="mt-3 text-gray-600">We could not match these details to an issued document. Check the number and document type. For receipts, use the donor email on the receipt.</p>}
            </section>}
        </div>
    </div>;
}
