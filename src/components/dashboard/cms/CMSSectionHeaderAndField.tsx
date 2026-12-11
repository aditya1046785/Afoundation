import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

/** Shared page header with title, subtitle, and Save button for CMS editors. */
export function CMSEditorHeader({
  title, subtitle, saving, onSave,
}: {
  title: string; subtitle: string; saving: boolean; onSave: () => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h2 className="font-serif text-xl font-bold text-slate-900">{title}</h2>
        <p className="text-slate-500 text-sm">{subtitle}</p>
      </div>
      <Button onClick={onSave} disabled={saving} className="bg-blue-800 hover:bg-blue-900 text-white">
        {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</> : <><Save className="w-4 h-4 mr-2" /> Save</>}
      </Button>
    </div>
  );
}

/** Shared single-line or multiline settings field bound to key/value state. */
export function CMSSettingsField({
  label, name, value, onChange, multiline = false, rows = 3, placeholder = "",
}: {
  label: string; name: string; value: string;
  onChange: (key: string, value: string) => void;
  multiline?: boolean; rows?: number; placeholder?: string;
}) {
  return (
    <div>
      <Label className="text-sm">{label}</Label>
      {multiline ? (
        <Textarea value={value} onChange={(e) => onChange(name, e.target.value)} rows={rows} placeholder={placeholder} />
      ) : (
        <Input value={value} onChange={(e) => onChange(name, e.target.value)} placeholder={placeholder} />
      )}
    </div>
  );
}
