import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import {
    seedAdminUser,
    seedInitialAnnouncement,
    seedLoadingQuotesAndFacts,
    seedSiteSettings,
} from "./seed-helpers";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log("🌱 Starting database seed...");
    await seedAdminUser(prisma);
    await seedSiteSettings(prisma);
    await seedLoadingQuotesAndFacts(prisma);
    await seedInitialAnnouncement(prisma);
    console.log("\n🎉 Database seeded successfully!");
    console.log("\n📋 Login Credentials:");
    console.log("   Email: admin@nirashray.org");
    console.log("   Password: Admin@123");
    console.log("\n⚠️  Please change the admin password after first login!");
}

main()
    .catch((e) => {
        console.error("❌ Seed error:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
