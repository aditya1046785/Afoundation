import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  deleteDownloadDocument,
  incrementDownloadCount,
  isDownloadsAdmin,
  updateDownloadDocument,
} from "@/logic/downloads";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isDownloadsAdmin(await auth())) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  const body = await request.json();
  const doc = await updateDownloadDocument(id, body);
  return NextResponse.json({ success: true, data: doc });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isDownloadsAdmin(await auth())) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  await deleteDownloadDocument(id);
  return NextResponse.json({ success: true, message: "Document deleted" });
}

export async function PATCH(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const doc = await incrementDownloadCount(id);
  return NextResponse.json({ success: true, data: doc });
}
