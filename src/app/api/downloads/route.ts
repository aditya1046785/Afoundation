import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { downloadDocumentSchema } from "@/lib/validations";
import { createDownloadDocument, isDownloadsAdmin, listDownloadDocuments } from "@/logic/downloads";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const docs = await listDownloadDocuments({
    adminMode: searchParams.get("admin") === "true",
    category: searchParams.get("category") || "",
  });
  return NextResponse.json({ success: true, data: docs });
}

export async function POST(request: NextRequest) {
  if (!isDownloadsAdmin(await auth())) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  const validation = downloadDocumentSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json({ success: false, error: validation.error.issues[0]?.message }, { status: 400 });
  }
  const doc = await createDownloadDocument(validation.data);
  return NextResponse.json({ success: true, data: doc }, { status: 201 });
}
