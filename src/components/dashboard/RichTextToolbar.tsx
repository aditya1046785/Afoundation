import type { Editor } from "@tiptap/react";
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough,
  AlignLeft, AlignCenter, AlignRight, AlignJustify,
  List, ListOrdered, Quote, Code, Link as LinkIcon,
  Image as ImageIcon, Undo, Redo, Minus, Type, Highlighter,
  Subscript as SubIcon, Superscript as SuperIcon, RemoveFormatting, ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const HL_COLORS = ["#fef08a", "#bbf7d0", "#bfdbfe", "#fecaca", "#e9d5ff", "#fed7aa", "#f9a8d4", "#a5f3fc", "#d1d5db"];
const TXT_COLORS = ["#1e293b", "#dc2626", "#16a34a", "#2563eb", "#9333ea", "#ea580c", "#0891b2", "#be185d", "#ca8a04"];

function ToolBtn({ onClick, active = false, disabled = false, tooltip, children }: {
  onClick: () => void; active?: boolean; disabled?: boolean; tooltip: string; children: React.ReactNode;
}) {
  return (
    <TooltipProvider delayDuration={300}><Tooltip>
      <TooltipTrigger asChild>
        <button type="button" onMouseDown={(e) => { e.preventDefault(); onClick(); }} disabled={disabled}
          className={`inline-flex items-center justify-center w-8 h-8 rounded-md text-sm transition-all duration-100 flex-shrink-0 ${active ? "bg-blue-100 text-blue-700 shadow-inner border border-blue-200" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"} ${disabled ? "opacity-30 cursor-not-allowed" : "cursor-pointer"}`}>
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="text-xs py-1 px-2">{tooltip}</TooltipContent>
    </Tooltip></TooltipProvider>
  );
}

const Sep = () => <div className="w-px h-5 bg-slate-200 mx-0.5 flex-shrink-0" />;

function ParagraphStylePopover({ editor }: { editor: Editor }) {
  const activeHeading = [1, 2, 3, 4].find((lvl) => editor.isActive("heading", { level: lvl }));
  const styles = [
    { label: "Paragraph", fn: () => editor.chain().focus().setParagraph().run(), active: editor.isActive("paragraph"), cls: "text-sm" },
    { label: "Heading 1", fn: () => editor.chain().focus().toggleHeading({ level: 1 }).run(), active: editor.isActive("heading", { level: 1 }), cls: "text-xl font-bold" },
    { label: "Heading 2", fn: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), active: editor.isActive("heading", { level: 2 }), cls: "text-lg font-semibold" },
    { label: "Heading 3", fn: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), active: editor.isActive("heading", { level: 3 }), cls: "text-base font-semibold" },
    { label: "Heading 4", fn: () => editor.chain().focus().toggleHeading({ level: 4 }).run(), active: editor.isActive("heading", { level: 4 }), cls: "text-sm font-semibold" },
  ];
  return (
    <Popover>
      <TooltipProvider delayDuration={300}><Tooltip>
        <TooltipTrigger asChild><PopoverTrigger asChild>
          <button type="button" className="flex items-center gap-1 px-2 h-8 rounded-md text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer transition-all">
            <Type className="w-3.5 h-3.5" />{activeHeading ? `H${activeHeading}` : "Para"}<ChevronDown className="w-3 h-3" />
          </button>
        </PopoverTrigger></TooltipTrigger>
        <TooltipContent side="bottom" className="text-xs">Paragraph Style</TooltipContent>
      </Tooltip></TooltipProvider>
      <PopoverContent className="w-40 p-1" align="start">
        {styles.map(({ label, fn, active, cls }) => (
          <button key={label} type="button" onMouseDown={(e) => { e.preventDefault(); fn(); }}
            className={`w-full text-left px-3 py-1.5 rounded ${cls} ${active ? "bg-blue-50 text-blue-700" : "text-slate-700 hover:bg-slate-100"}`}>{label}</button>
        ))}
      </PopoverContent>
    </Popover>
  );
}

function ColorPickers({ editor }: { editor: Editor }) {
  const currentColor = (editor.getAttributes("textStyle") as { color?: string }).color || "#1e293b";
  return (
    <>
      <Popover>
        <TooltipProvider delayDuration={300}><Tooltip>
          <TooltipTrigger asChild><PopoverTrigger asChild>
            <button type="button" className={`inline-flex items-center justify-center w-8 h-8 rounded-md transition-all ${editor.isActive("highlight") ? "bg-yellow-100 text-yellow-700" : "text-slate-600 hover:bg-slate-100"}`}><Highlighter className="w-3.5 h-3.5" /></button>
          </PopoverTrigger></TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">Highlight</TooltipContent>
        </Tooltip></TooltipProvider>
        <PopoverContent className="w-36 p-2" align="start">
          <p className="text-xs text-slate-500 mb-2">Highlight colour</p>
          <div className="grid grid-cols-5 gap-1">
            {HL_COLORS.map((c) => <button key={c} type="button" onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().setHighlight({ color: c }).run(); }} className="w-6 h-6 rounded border border-slate-200 hover:scale-110 transition-transform" style={{ background: c }} />)}
            <button type="button" onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().unsetHighlight().run(); }} title="Remove" className="w-6 h-6 rounded border border-slate-200 text-red-400 text-xs flex items-center justify-center hover:bg-red-50">✕</button>
          </div>
        </PopoverContent>
      </Popover>
      <Popover>
        <TooltipProvider delayDuration={300}><Tooltip>
          <TooltipTrigger asChild><PopoverTrigger asChild>
            <button type="button" className="inline-flex flex-col items-center justify-center w-8 h-8 rounded-md text-slate-600 hover:bg-slate-100 cursor-pointer transition-all">
              <span className="text-xs font-bold leading-none">A</span><div className="w-4 h-1 rounded-sm mt-0.5" style={{ backgroundColor: currentColor }} />
            </button>
          </PopoverTrigger></TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">Text Colour</TooltipContent>
        </Tooltip></TooltipProvider>
        <PopoverContent className="w-40 p-2" align="start">
          <p className="text-xs text-slate-500 mb-2">Text colour</p>
          <div className="grid grid-cols-5 gap-1">
            {TXT_COLORS.map((c) => <button key={c} type="button" onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().setColor(c).run(); }} className="w-6 h-6 rounded border border-slate-200 hover:scale-110 transition-transform" style={{ background: c }} />)}
          </div>
          <button type="button" onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().unsetColor().run(); }} className="mt-2 w-full text-xs text-slate-400 hover:text-slate-600 py-1 rounded hover:bg-slate-100">Reset colour</button>
        </PopoverContent>
      </Popover>
    </>
  );
}

function LinkAndImagePopovers(props: {
  editor: Editor; linkOpen: boolean; setLinkOpen: (o: boolean) => void; linkUrl: string; setLinkUrl: (v: string) => void; applyLink: () => void;
  imgOpen: boolean; setImgOpen: (o: boolean) => void; imageUrl: string; setImageUrl: (v: string) => void; insertImage: () => void;
  uploadingImage: boolean; onImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <>
      <Popover open={props.linkOpen} onOpenChange={props.setLinkOpen}>
        <TooltipProvider delayDuration={300}><Tooltip>
          <TooltipTrigger asChild><PopoverTrigger asChild>
            <button type="button" className={`inline-flex items-center justify-center w-8 h-8 rounded-md transition-all ${props.editor.isActive("link") ? "bg-blue-100 text-blue-700 border border-blue-200" : "text-slate-600 hover:bg-slate-100"}`}><LinkIcon className="w-3.5 h-3.5" /></button>
          </PopoverTrigger></TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">Insert / Edit Link</TooltipContent>
        </Tooltip></TooltipProvider>
        <PopoverContent className="w-72 p-3" align="start">
          <p className="text-sm font-medium text-slate-700 mb-2">Insert Link</p>
          <Input placeholder="https://example.com" value={props.linkUrl} onChange={(e) => props.setLinkUrl(e.target.value)} onKeyDown={(e) => e.key === "Enter" && props.applyLink()} className="mb-2 text-sm h-8" />
          <div className="flex gap-2">
            <Button type="button" size="sm" onClick={props.applyLink} className="flex-1 bg-blue-700 hover:bg-blue-800 text-white h-7 text-xs">Apply</Button>
            {props.editor.isActive("link") && <Button type="button" size="sm" variant="outline" onClick={() => { props.editor.chain().focus().unsetLink().run(); props.setLinkOpen(false); }} className="flex-1 h-7 text-xs">Remove</Button>}
          </div>
        </PopoverContent>
      </Popover>
      <Popover open={props.imgOpen} onOpenChange={props.setImgOpen}>
        <TooltipProvider delayDuration={300}><Tooltip>
          <TooltipTrigger asChild><PopoverTrigger asChild>
            <button type="button" className="inline-flex items-center justify-center w-8 h-8 rounded-md text-slate-600 hover:bg-slate-100 transition-all"><ImageIcon className="w-3.5 h-3.5" /></button>
          </PopoverTrigger></TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">Insert Image (URL)</TooltipContent>
        </Tooltip></TooltipProvider>
        <PopoverContent className="w-80 p-3" align="start">
          <p className="text-sm font-medium text-slate-700 mb-1">Insert Image</p>
          <p className="text-xs text-slate-400 mb-2">Paste a public image URL or upload from your device</p>
          <Input placeholder="https://example.com/photo.jpg" value={props.imageUrl} onChange={(e) => props.setImageUrl(e.target.value)} onKeyDown={(e) => e.key === "Enter" && props.insertImage()} className="mb-2 text-sm h-8" />
          <Button type="button" size="sm" onClick={props.insertImage} className="w-full bg-blue-700 hover:bg-blue-800 text-white h-7 text-xs">Insert Image</Button>
          <label className="mt-2 flex w-full items-center justify-center rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer">
            {props.uploadingImage ? "Uploading..." : "Upload Image"}
            <input type="file" accept="image/*" className="hidden" onChange={props.onImageUpload} disabled={props.uploadingImage} />
          </label>
        </PopoverContent>
      </Popover>
    </>
  );
}

/** Full Tiptap formatting, color, link, and image-upload toolbar. */
export function RichTextToolbar(props: Parameters<typeof LinkAndImagePopovers>[0]) {
  const { editor } = props;
  return (
    <div className="bg-slate-50 border-b border-slate-200 px-2 py-1.5 flex flex-wrap items-center gap-0.5">
      <ToolBtn onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} tooltip="Undo (Ctrl+Z)"><Undo className="w-3.5 h-3.5" /></ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} tooltip="Redo (Ctrl+Y)"><Redo className="w-3.5 h-3.5" /></ToolBtn>
      <Sep /><ParagraphStylePopover editor={editor} /><Sep />
      <ToolBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")} tooltip="Bold (Ctrl+B)"><Bold className="w-3.5 h-3.5" /></ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")} tooltip="Italic (Ctrl+I)"><Italic className="w-3.5 h-3.5" /></ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive("underline")} tooltip="Underline (Ctrl+U)"><UnderlineIcon className="w-3.5 h-3.5" /></ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive("strike")} tooltip="Strikethrough"><Strikethrough className="w-3.5 h-3.5" /></ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().toggleSubscript().run()} active={editor.isActive("subscript")} tooltip="Subscript"><SubIcon className="w-3.5 h-3.5" /></ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().toggleSuperscript().run()} active={editor.isActive("superscript")} tooltip="Superscript"><SuperIcon className="w-3.5 h-3.5" /></ToolBtn>
      <Sep /><ColorPickers editor={editor} />
      <ToolBtn onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()} tooltip="Clear Formatting"><RemoveFormatting className="w-3.5 h-3.5" /></ToolBtn>
      <Sep />
      <ToolBtn onClick={() => editor.chain().focus().setTextAlign("left").run()} active={editor.isActive({ textAlign: "left" })} tooltip="Align Left"><AlignLeft className="w-3.5 h-3.5" /></ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().setTextAlign("center").run()} active={editor.isActive({ textAlign: "center" })} tooltip="Align Center"><AlignCenter className="w-3.5 h-3.5" /></ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().setTextAlign("right").run()} active={editor.isActive({ textAlign: "right" })} tooltip="Align Right"><AlignRight className="w-3.5 h-3.5" /></ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().setTextAlign("justify").run()} active={editor.isActive({ textAlign: "justify" })} tooltip="Justify"><AlignJustify className="w-3.5 h-3.5" /></ToolBtn>
      <Sep />
      <ToolBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive("bulletList")} tooltip="Bullet List"><List className="w-3.5 h-3.5" /></ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive("orderedList")} tooltip="Numbered List"><ListOrdered className="w-3.5 h-3.5" /></ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive("blockquote")} tooltip="Blockquote"><Quote className="w-3.5 h-3.5" /></ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive("code")} tooltip="Inline Code"><Code className="w-3.5 h-3.5" /></ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive("codeBlock")} tooltip="Code Block"><span className="text-xs font-mono font-bold leading-none">{"</>"}</span></ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().setHorizontalRule().run()} tooltip="Horizontal Divider"><Minus className="w-3.5 h-3.5" /></ToolBtn>
      <Sep /><LinkAndImagePopovers {...props} />
    </div>
  );
}
