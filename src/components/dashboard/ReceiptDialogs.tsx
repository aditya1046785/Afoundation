import type { Dispatch, SetStateAction } from "react";
import { AlertTriangle, Loader2, Lock, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ManualReceiptForm } from "@/logic/receipt-chat-client";

function ManualReceiptFields({
  form, setForm, onChange,
}: {
  form: ManualReceiptForm;
  setForm: Dispatch<SetStateAction<ManualReceiptForm>>;
  onChange: <K extends keyof ManualReceiptForm>(key: K, value: ManualReceiptForm[K]) => void;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      <Input placeholder="Donor Name *" value={form.donorName} onChange={(e) => onChange("donorName", e.target.value)} />
      <Input placeholder="Donor Email *" type="email" value={form.donorEmail} onChange={(e) => onChange("donorEmail", e.target.value)} />
      <Input placeholder="Donor Phone" value={form.donorPhone} onChange={(e) => onChange("donorPhone", e.target.value)} />
      <fieldset className="rounded-lg border p-3 text-sm">
        <legend className="px-1 font-medium">Does the donor want the 80G tax benefit?</legend>
        <label className="mr-4 inline-flex items-center gap-2"><input type="radio" name="manual-80g" checked={form.wants80G === true} onChange={() => onChange("wants80G", true)} />Yes</label>
        <label className="inline-flex items-center gap-2"><input type="radio" name="manual-80g" checked={form.wants80G === false} onChange={() => setForm((c) => ({ ...c, wants80G: false, donorPAN: "" }))} />No</label>
      </fieldset>
      {form.wants80G && <Input placeholder="PAN Number *" aria-label="PAN Number" maxLength={10} required value={form.donorPAN} onChange={(e) => onChange("donorPAN", e.target.value)} />}
      <Input placeholder="Amount (INR) *" type="number" min="1" value={form.amount} onChange={(e) => onChange("amount", e.target.value)} />
      <Input placeholder="Purpose" value={form.purpose} onChange={(e) => onChange("purpose", e.target.value)} />
      <Select value={form.source} onValueChange={(value: "MANUAL" | "OFFLINE") => onChange("source", value)}>
        <SelectTrigger><SelectValue placeholder="Source" /></SelectTrigger>
        <SelectContent><SelectItem value="MANUAL">Manual</SelectItem><SelectItem value="OFFLINE">Offline</SelectItem></SelectContent>
      </Select>
      <Select value={form.paymentMode} onValueChange={(value: ManualReceiptForm["paymentMode"]) => onChange("paymentMode", value)}>
        <SelectTrigger><SelectValue placeholder="Payment Mode" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="CASH">Cash</SelectItem><SelectItem value="UPI">UPI</SelectItem>
          <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem><SelectItem value="CHEQUE">Cheque</SelectItem>
          <SelectItem value="CARD">Card</SelectItem><SelectItem value="OTHER">Other</SelectItem>
        </SelectContent>
      </Select>
      <Input placeholder={form.paymentMode === "CASH" ? "Payment Reference (optional)" : "Transaction ID / Payment Reference *"} value={form.paymentReference} onChange={(e) => onChange("paymentReference", e.target.value)} />
      <Input placeholder="Referral Code (optional)" value={form.referralCode} onChange={(e) => onChange("referralCode", e.target.value)} />
    </div>
  );
}

/** Modal dialog to create and immediately download a manual/offline donation receipt. */
export function CreateReceiptDialog({
  open, onOpenChange, form, setForm, onChange, isSubmitting, onSubmit,
}: {
  open: boolean; onOpenChange: (open: boolean) => void;
  form: ManualReceiptForm; setForm: Dispatch<SetStateAction<ManualReceiptForm>>;
  onChange: <K extends keyof ManualReceiptForm>(key: K, value: ManualReceiptForm[K]) => void;
  isSubmitting: boolean; onSubmit: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="bg-amber-600 hover:bg-amber-700 text-white"><Plus className="w-4 h-4 mr-2" />Generate Receipt</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Generate Manual Receipt</DialogTitle>
          <DialogDescription>Add an offline/manual donation entry and issue receipt instantly.</DialogDescription>
        </DialogHeader>
        <ManualReceiptFields form={form} setForm={setForm} onChange={onChange} />
        <p className="text-xs text-slate-500 -mt-1">Transaction ID is mandatory for UPI, bank transfer, cheque, card, and other non-cash payments.</p>
        <Input placeholder="Notes (optional)" value={form.notes} onChange={(e) => onChange("notes", e.target.value)} />
        <div className="flex justify-end gap-2 mt-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>Cancel</Button>
          <Button onClick={onSubmit} disabled={isSubmitting} className="bg-amber-600 hover:bg-amber-700 text-white">
            {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}Create and Download
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Password-confirmed dialog to delete all donation/receipt entries. */
export function DeleteAllReceiptsDialog({
  open, onOpenChange, password, onPasswordChange, confirmText, onConfirmTextChange, isDeleting, onConfirm,
}: {
  open: boolean; onOpenChange: (open: boolean) => void;
  password: string; onPasswordChange: (v: string) => void;
  confirmText: string; onConfirmTextChange: (v: string) => void;
  isDeleting: boolean; onConfirm: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="destructive" className="shadow-sm"><Trash2 className="w-4 h-4 mr-2" />Delete All Entries</Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-700"><AlertTriangle className="w-5 h-5" />Dangerous action</DialogTitle>
          <DialogDescription>This will permanently delete all receipt / donation entries from the database. Admin password is required.</DialogDescription>
        </DialogHeader>
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          This does not affect users or members. It only clears donation records, so the next donation count will start from zero again.
        </div>
        <div className="space-y-3">
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input type="password" placeholder="Enter admin password" className="pl-9" value={password} onChange={(e) => onPasswordChange(e.target.value)} />
          </div>
          <Input placeholder="Type DELETE ALL to confirm" value={confirmText} onChange={(e) => onConfirmTextChange(e.target.value)} />
        </div>
        <div className="flex justify-end gap-2 mt-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isDeleting}>Cancel</Button>
          <Button variant="destructive" onClick={onConfirm} disabled={isDeleting}>
            {isDeleting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}Delete Everything
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
