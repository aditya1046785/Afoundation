import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { LOADING_FACTS, LOADING_QUOTES, SITE_SETTINGS } from "./seed-data";

export async function seedAdminUser(prisma: PrismaClient): Promise<void> {
    const hashedPassword = await bcrypt.hash("Admin@123", 10);
    const admin = await prisma.user.upsert({
        where: { email: "admin@nirashray.org" },
        update: {},
        create: {
            name: "Super Admin",
            email: "admin@nirashray.org",
            password: hashedPassword,
            role: "SUPER_ADMIN",
            phone: "9876543210",
            isActive: true,
        },
    });

    await prisma.member.upsert({
        where: { userId: admin.id },
        update: {},
        create: {
            memberId: "NF-2025-0001",
            userId: admin.id,
            membershipType: "HONORARY",
            isApproved: true,
        },
    });
    console.log("✅ Admin user created:", admin.email);
}

export async function seedSiteSettings(prisma: PrismaClient): Promise<void> {
    console.log("📝 Seeding site settings...");
    for (const [key, value] of Object.entries(SITE_SETTINGS)) {
        await prisma.siteSettings.upsert({
            where: { key },
            update: { value },
            create: { key, value },
        });
    }
    console.log(`✅ Seeded ${Object.keys(SITE_SETTINGS).length} site settings`);
}

export async function seedLoadingQuotesAndFacts(prisma: PrismaClient): Promise<void> {
    console.log("💬 Seeding loading quotes...");
    for (const quote of LOADING_QUOTES) {
        await prisma.loadingQuote.create({ data: quote });
    }
    console.log("📊 Seeding loading facts...");
    for (const fact of LOADING_FACTS) {
        await prisma.loadingFact.create({ data: fact });
    }
}

export async function seedInitialAnnouncement(prisma: PrismaClient): Promise<void> {
    await prisma.announcement.create({
        data: {
            message: "Welcome to Nirashray Foundation! Register as a member and make a difference.",
            linkText: "Register Now",
            linkUrl: "/register",
            type: "INFO",
            isActive: true,
        },
    });
    console.log("✅ Seeded announcement");
}
