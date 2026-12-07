import { revalidatePublicContent } from "@/lib/public-cache";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const session = await auth();
    if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }
    const { id } = await params;
    const body = await request.json();
    const album = await prisma.galleryAlbum.update({ where: { id }, data: body });
    revalidatePublicContent();
    return NextResponse.json({ success: true, data: album });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const session = await auth();
    if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }
    const { id } = await params;
    await prisma.galleryAlbum.delete({ where: { id } }); // Cascades to photos
    revalidatePublicContent();
    return NextResponse.json({ success: true, message: "Album deleted" });
}
