"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import Underline from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import CharacterCount from "@tiptap/extension-character-count";
import Color from "@tiptap/extension-color";
import { TextStyle } from "@tiptap/extension-text-style";
import Highlight from "@tiptap/extension-highlight";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import { useEffect, useState, useCallback } from "react";
import { uploadImageToCloudinary } from "@/lib/cloudinary-upload";
import { normalizeEditorLinkUrl } from "@/logic/blog-editor";
import { RichTextToolbar } from "./RichTextToolbar";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = "Start writing your blog post…",
}: RichTextEditorProps) {
  const [linkUrl, setLinkUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [linkOpen, setLinkOpen] = useState(false);
  const [imgOpen, setImgOpen] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4] },
        bulletList: { keepMarks: true },
        orderedList: { keepMarks: true },
      }),
      Underline,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Link.configure({ openOnClick: false, HTMLAttributes: { class: "text-blue-600 underline cursor-pointer" } }),
      Image.configure({ inline: false, HTMLAttributes: { class: "rounded-lg max-w-full my-4 mx-auto block shadow-md" } }),
      Placeholder.configure({ placeholder }),
      CharacterCount,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      Subscript,
      Superscript,
    ],
    content: value || "",
    onUpdate: ({ editor: ed }) => onChange(ed.getHTML()),
    editorProps: { attributes: { class: "focus:outline-none min-h-[480px]" } },
    immediatelyRender: false,
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) editor.commands.setContent(value || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const applyLink = useCallback(() => {
    if (!editor) return;
    if (linkUrl.trim()) editor.chain().focus().setLink({ href: normalizeEditorLinkUrl(linkUrl) }).run();
    else editor.chain().focus().unsetLink().run();
    setLinkUrl("");
    setLinkOpen(false);
  }, [editor, linkUrl]);

  const insertImage = useCallback(() => {
    if (!editor || !imageUrl.trim()) return;
    editor.chain().focus().setImage({ src: imageUrl }).run();
    setImageUrl("");
    setImgOpen(false);
  }, [editor, imageUrl]);

  const handleImageUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !editor) return;
    setUploadingImage(true);
    try {
      const secureUrl = await uploadImageToCloudinary(file);
      editor.chain().focus().setImage({ src: secureUrl }).run();
      setImgOpen(false);
    } catch (error) {
      console.error("Rich text image upload failed:", error);
    } finally {
      setUploadingImage(false);
      event.target.value = "";
    }
  }, [editor]);

  if (!editor) return null;

  const words = editor.storage.characterCount?.words?.() ?? 0;
  const chars = editor.storage.characterCount?.characters?.() ?? 0;

  return (
    <div className="flex flex-col border border-slate-200 rounded-xl overflow-hidden shadow-sm bg-white">
      <RichTextToolbar
        editor={editor}
        linkOpen={linkOpen} setLinkOpen={setLinkOpen} linkUrl={linkUrl} setLinkUrl={setLinkUrl} applyLink={applyLink}
        imgOpen={imgOpen} setImgOpen={setImgOpen} imageUrl={imageUrl} setImageUrl={setImageUrl} insertImage={insertImage}
        uploadingImage={uploadingImage} onImageUpload={handleImageUpload}
      />
      <div className="px-8 py-6 bg-white flex-1 cursor-text editor-prose" onClick={() => editor.commands.focus()}>
        <EditorContent editor={editor} />
      </div>
      <div className="bg-slate-50 border-t border-slate-200 px-4 py-1.5 flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span>{words} words</span><span className="w-px h-3 bg-slate-200" /><span>{chars} characters</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          {editor.isActive("bold") && <span className="font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">B</span>}
          {editor.isActive("italic") && <span className="italic text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">I</span>}
          {editor.isActive("link") && <span className="text-blue-500 bg-blue-50 px-1.5 py-0.5 rounded">🔗 Link</span>}
          {editor.isActive("heading", { level: 1 }) && <span className="text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">H1</span>}
          {editor.isActive("heading", { level: 2 }) && <span className="text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">H2</span>}
        </div>
      </div>
    </div>
  );
}
