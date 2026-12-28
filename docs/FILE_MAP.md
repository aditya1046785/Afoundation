# File Map

Snapshot: 2026-12-11. 366 source/config/test files; physical lines include blanks/comments. Includes root helpers, styles, schema/migrations, email templates and static HTML. Excludes assets/fonts/licenses, prose, empty `.codex`, build/dependency directories and generated lockfile. UI is the primary layer for pages even when they query DB; tests use Logic.

| File Path | Layer (UI / API / Logic / DB / Types / Config) | Line Count | 1-Line Description |
| --- | --- | ---: | --- |
| `prisma/migrations/20261216120000_payment_integrity/migration.sql` | DB | 7 | Unique payment IDs and receipt sequence. |
| `src/app/(public)/verify/page.tsx` | UI | 11 | Public verification page with client-side form. |
| `src/components/public/VerificationForm.tsx` | UI | 87 | Verification form with in-place results and loading state. |
| `src/app/api/public/verify/route.ts` | API | 21 | Public document verification request handler. |
| `src/app/(public)/verify/[memberId]/page.tsx` | UI | 6 | Legacy member QR verification redirect. |
| `src/app/(public)/verify/cert/[certificateNo]/page.tsx` | UI | 6 | Legacy certificate QR verification redirect. |
| `src/logic/public-verification.ts` | Logic | 50 | Live ID card, certificate and receipt verification queries. |
| `.env.example` | Config | 31 | Example environment variable names and placeholder values. |
| `.gitignore` | Config | 62 | Version-control exclusions for generated, local, and private Markdown files. |
| `components.json` | Config | 23 | shadcn component generator style and aliases. |
| `components/Certificate/CertificateGenerator.jsx` | UI | 171 | Download-only certificate form, member selection and preview composition. |
| `components/Certificate/CertificatePreviewCard.jsx` | UI | 56 | Certificate preview card with Great Vibes script font and overlay layout. |
| `config/certificateConfig.js` | Config | 87 | Certificate background and overlay placement configuration. |
| `design/nirashray-redesign-preview.html` | UI | 169 | Standalone static redesign preview linking extracted CSS and JS. |
| `design/nirashray-redesign-preview.css` | UI | 2 | Barrel stylesheet importing redesign preview base and section styles. |
| `design/preview-base.css` | UI | 82 | Redesign preview root tokens, typography, header and hero styles. |
| `design/preview-sections.css` | UI | 59 | Redesign preview donor form, proof, mobile bar and responsive styles. |
| `design/nirashray-redesign-preview.js` | UI | 55 | Redesign preview interactive frequency, amount and checkout toggle script. |
| `emails/emailStyles.ts` | UI | 23 | Shared inline style constants for root React email templates. |
| `emails/certificate-issued.tsx` | UI | 38 | certificate issued React email template. |
| `emails/donation-receipt.tsx` | UI | 101 | donation receipt React email template. |
| `emails/member-approved.tsx` | UI | 37 | member approved React email template. |
| `emails/member-rejected.tsx` | UI | 42 | member rejected React email template. |
| `emails/welcome.tsx` | UI | 90 | welcome React email template. |
| `eslint.config.mjs` | Config | 18 | Next.js ESLint presets and ignore patterns. |
| `lib/api/pagination.ts` | Logic | 16 | Parse and bound page/pageSize query parameters. |
| `lib/auth.ts` | Logic | 85 | NextAuth credentials, Prisma adapter, JWT and session status refresh. |
| `lib/constants.ts` | Logic | 95 | Application labels, roles, dimensions and public constants. |
| `lib/dashboard-series.ts` | Logic | 54 | Build dashboard series from daily donation/member aggregates. |
| `lib/email.ts` | Logic | 155 | Render email templates and dispatch Resend notifications/receipt attachments. |
| `lib/event-participants.ts` | Logic | 71 | Merge registrations and completed donations into event participants. |
| `lib/partner-payments.ts` | Logic | 1 | Compatibility facade for src/logic/partner-payments.ts; confirmPartnerPayment preserved. |
| `lib/partners.ts` | Logic | 40 | Partner schemas, JSON parser, fixed price and payment matching. |
| `lib/pdf-generator.ts` | Logic | 6 | Compatibility barrel re-exporting browser ID card, certificate and receipt PDF downloads. |
| `lib/prisma.ts` | DB | 25 | Shared PostgreSQL Prisma client and development singleton. |
| `lib/public-cache.ts` | Logic | 6 | Invalidate public layout/page caches after content writes. |
| `lib/qr-generator.ts` | Logic | 42 | Generate member and certificate QR data URLs. |
| `lib/razorpay.ts` | Logic | 26 | Razorpay SDK client and order-payment signature verification. |
| `lib/receipt-payment-mark.ts` | Logic | 12 | Select receipt payment mark by source/mode. |
| `lib/receipt-pdf.ts` | Logic | 104 | Server-only receipt PDF buffer over background artwork using shared preparation logic. |
| `lib/security.ts` | Logic | 114 | Signed CAPTCHA, client IP and DB-backed registration rate limits. |
| `lib/services/dashboard.ts` | Logic | 1 | Compatibility facade for src/logic/dashboard.ts; existing exports preserved. |
| `lib/services/member-access.ts` | Logic | 1 | Compatibility facade for src/logic/member-access.ts; existing exports preserved. |
| `lib/services/public-donations.ts` | Logic | 1 | Compatibility facade for src/logic/public-donations.ts; existing exports preserved. |
| `lib/site-settings.ts` | Logic | 63 | Cached settings reads and transactional writes with invalidation. |
| `lib/state-transitions.ts` | Logic | 41 | Payment/subscription transition maps and source-state helpers. |
| `lib/utils.ts` | Logic | 11 | Class merging cn helper and compatibility barrel for domain formatters. |
| `lib/validations.ts` | Logic | 3 | Compatibility barrel re-exporting domain Zod validation schemas and types. |
| `next-env.d.ts` | Types | 6 | Generated Next.js environment and route type references. |
| `next.config.ts` | Config | 33 | Next.js image, header and build configuration. |
| `package.json` | Config | 116 | Dependencies and development/build/database scripts. |
| `postcss.config.mjs` | Config | 7 | Tailwind CSS PostCSS plugin configuration. |
| `prisma.config.ts` | Config | 16 | Prisma schema/migration paths and datasource configuration. |
| `prisma/migrations/20261118172000_add_webhook_event/migration.sql` | DB | 12 | Database migration: add webhook event. |
| `prisma/migrations/20261118194000_add_chat_message_client_id/migration.sql` | DB | 8 | Database migration: add chat message client id. |
| `prisma/migrations/20261206180000_event_registration/migration.sql` | DB | 13 | Database migration: event registration. |
| `prisma/migrations/20261206200000_partner_applications/migration.sql` | DB | 20 | Database migration: partner applications. |
| `prisma/migrations/20261207090000_performance_indexes/migration.sql` | DB | 6 | Database migration: performance indexes. |
| `prisma/migrations/20261207100000_donation_status_paid_at_index/migration.sql` | DB | 3 | Database migration: donation status paid at index. |
| `prisma/migrations/20261210160000_donation_80g_preference/migration.sql` | DB | 3 | Database migration: donation 80g preference. |
| `prisma/schema.prisma` | DB | 587 | PostgreSQL models, relations, enums, indexes and client generator. |
| `prisma/seed.ts` | DB | 36 | Database seed entrypoint orchestrating ordered seed helpers. |
| `prisma/seed-data.ts` | DB | 173 | Seed constants for site settings, loading quotes and loading facts. |
| `prisma/seed-helpers.ts` | DB | 67 | Ordered seed helpers for admin user, settings, quotes/facts and announcement. |
| `src/app/(auth)/layout.tsx` | UI | 5 | (auth) layout and access/shell composition. |
| `src/app/(auth)/login/page.tsx` | UI | 60 | login page. |
| `src/app/(auth)/register/page.tsx` | UI | 60 | register page. |
| `src/app/(dashboard)/admin/announcements/page.tsx` | UI | 143 | admin / announcements page. |
| `src/app/(dashboard)/admin/blog/edit/[id]/page.tsx` | UI | 124 | Blog edit page loading post, composing shared editor sections and PUT submission. |
| `src/app/(dashboard)/admin/blog/new/page.tsx` | UI | 109 | Blog creation page with auto-slug, shared editor sections and POST submission. |
| `src/app/(dashboard)/admin/blog/page.tsx` | UI | 198 | admin / blog page. |
| `src/app/(dashboard)/admin/certificates/new/page.tsx` | UI | 10 | admin / certificates / new page. |
| `src/app/(dashboard)/admin/certificates/page.tsx` | UI | 88 | Admin certificates page delegating query to certificate-issuance logic. |
| `src/app/(dashboard)/admin/crowdfunding/[id]/edit/page.tsx` | UI | 100 | Campaign edit page loading read-all list, composing shared sections and PUT submission. |
| `src/app/(dashboard)/admin/crowdfunding/new/page.tsx` | UI | 78 | Campaign creation page composing shared sections, upload and POST submission. |
| `src/app/(dashboard)/admin/crowdfunding/page.tsx` | UI | 146 | admin / crowdfunding page. |
| `src/app/(dashboard)/admin/donations/page.tsx` | UI | 106 | Server donation ledger delegating 80G counts, totals and pagination to donations logic. |
| `src/app/(dashboard)/admin/downloads/page.tsx` | UI | 139 | admin / downloads page. |
| `src/app/(dashboard)/admin/events/[id]/page.tsx` | UI | 129 | admin / events / [id] page. |
| `src/app/(dashboard)/admin/events/new/page.tsx` | UI | 4 | admin / events / new page. |
| `src/app/(dashboard)/admin/events/page.tsx` | UI | 194 | admin / events page. |
| `src/app/(dashboard)/admin/gallery/new/page.tsx` | UI | 119 | Gallery upload page delegating album/photo sequence and form/preview sections. |
| `src/app/(dashboard)/admin/gallery/page.tsx` | UI | 97 | admin / gallery page. |
| `src/app/(dashboard)/admin/id-cards/offline/page.tsx` | UI | 10 | admin / id cards / offline page. |
| `src/app/(dashboard)/admin/id-cards/page.tsx` | UI | 79 | Admin ID cards page delegating query to id-card-issuance logic. |
| `src/app/(dashboard)/admin/layout.tsx` | UI | 28 | (dashboard) / admin layout and access/shell composition. |
| `src/app/(dashboard)/admin/live-chat/page.tsx` | UI | 42 | admin / live chat page. |
| `src/app/(dashboard)/admin/members/page.tsx` | UI | 19 | admin / members page. |
| `src/app/(dashboard)/admin/messages/page.tsx` | UI | 79 | admin / messages page with server DB queries. |
| `src/app/(dashboard)/admin/page.tsx` | UI | 30 | Admin overview page delegating UTC queries and series to admin-overview logic. |
| `src/app/(dashboard)/admin/partners/page.tsx` | UI | 15 | Admin partners page delegating curated partners and applications to partners logic. |
| `src/app/(dashboard)/admin/receipts/page.tsx` | UI | 17 | admin / receipts page. |
| `src/app/(dashboard)/admin/referrals/page.tsx` | UI | 38 | Admin referrals page delegating summary queries to referral-screens logic. |
| `src/app/(dashboard)/admin/requests/companies/page.tsx` | UI | 4 | admin / requests / companies page. |
| `src/app/(dashboard)/admin/requests/page.tsx` | UI | 11 | admin / requests page. |
| `src/app/(dashboard)/admin/requests/payments/page.tsx` | UI | 4 | admin / requests / payments page. |
| `src/app/(dashboard)/admin/settings/page.tsx` | UI | 129 | Admin settings page delegating load/save to useSiteSettingsEditor and CMSSettingsField. |
| `src/app/(dashboard)/admin/team/new/page.tsx` | UI | 93 | Team member creation page composing form section cards and POST submission. |
| `src/app/(dashboard)/admin/team/page.tsx` | UI | 102 | admin / team page. |
| `src/app/(dashboard)/admin/website-content/about/page.tsx` | UI | 13 | admin / website content / about page. |
| `src/app/(dashboard)/admin/website-content/contact/page.tsx` | UI | 13 | admin / website content / contact page. |
| `src/app/(dashboard)/admin/website-content/donate/page.tsx` | UI | 13 | admin / website content / donate page. |
| `src/app/(dashboard)/admin/website-content/general/page.tsx` | UI | 19 | admin / website content / general page. |
| `src/app/(dashboard)/admin/website-content/home/page.tsx` | UI | 19 | admin / website content / home page. |
| `src/app/(dashboard)/admin/website-content/nav-footer/page.tsx` | UI | 137 | Admin nav/footer editor delegating settings state and JSON link helpers. |
| `src/app/(dashboard)/admin/website-content/page.tsx` | UI | 49 | admin / website content page. |
| `src/app/(dashboard)/member/certificates/page.tsx` | UI | 122 | Member certificates page delegating queries to member-screens logic. |
| `src/app/(dashboard)/member/dashboard/page.tsx` | UI | 53 | Member dashboard page delegating queries and rendering summary/activity views. |
| `src/app/(dashboard)/member/donations/page.tsx` | UI | 76 | Member donations page delegating queries to member-screens logic. |
| `src/app/(dashboard)/member/id-card/page.tsx` | UI | 81 | Member ID card page composing preview canvas, about panel and empty state. |
| `src/app/(dashboard)/member/layout.tsx` | UI | 32 | (dashboard) / member layout delegating approval check to member-screens logic. |
| `src/app/(dashboard)/member/live-chat/page.tsx` | UI | 27 | member / live chat page. |
| `src/app/(dashboard)/member/profile/page.tsx` | UI | 172 | Profile image/password controls; members/me PUT updates image only. |
| `src/app/(dashboard)/member/referrals/page.tsx` | UI | 53 | Member referrals page delegating summary queries to referral-screens logic. |
| `src/app/(public)/about/page.tsx` | UI | 195 | about page. |
| `src/app/(public)/blog/[slug]/page.tsx` | UI | 83 | Blog post page delegating cached slug read and after() view increment to blog logic. |
| `src/app/(public)/blog/page.tsx` | UI | 176 | blog page. |
| `src/app/(public)/contact/page.tsx` | UI | 104 | contact page. |
| `src/app/(public)/donate/page.tsx` | UI | 101 | Donate page delegating open event and settings queries to events logic. |
| `src/app/(public)/donation-privacy-policy/page.tsx` | UI | 85 | donation privacy policy page. |
| `src/app/(public)/downloads/page.tsx` | UI | 86 | Downloads page delegating visible document query and categories to downloads logic. |
| `src/app/(public)/events/page.tsx` | UI | 111 | Events page delegating upcoming/past queries to events logic. |
| `src/app/(public)/gallery/[slug]/page.tsx` | UI | 73 | Gallery album page delegating cached slug read to gallery logic with static params. |
| `src/app/(public)/gallery/page.tsx` | UI | 90 | Gallery index page delegating visible album query to gallery logic. |
| `src/app/(public)/layout.tsx` | UI | 27 | Public shell delegating settings and open-event reads to events logic. |
| `src/app/(public)/page.tsx` | UI | 42 | Homepage composition delegating settings, team, partners and hero gallery reads. |
| `src/app/(public)/pending-approval/page.tsx` | UI | 76 | Pending approval page delegating fresh approval check to member-access logic. |
| `src/app/(public)/refund-and-cancellation-policy/page.tsx` | UI | 68 | refund and cancellation policy page. |
| `src/app/(public)/team/page.tsx` | UI | 105 | Team page delegating visible member query and photo sanitization to team logic. |
| `src/app/(public)/terms-and-conditions/page.tsx` | UI | 79 | terms and conditions page. |
| `src/app/api/announcements/[id]/route.ts` | API | 22 | Thin admin announcement update/delete transport delegating date mapping and writes. |
| `src/app/api/announcements/route.ts` | API | 26 | Thin announcement list/create transport preserving admin flag and validation. |
| `src/app/api/auth/[...nextauth]/route.ts` | API | 3 | Delegate NextAuth credential sign-in, sessions and authentication callbacks. |
| `src/app/api/auth/change-password/route.ts` | API | 20 | Thin authenticated password-change transport delegating verification and cost-12 hashing. |
| `src/app/api/auth/position/route.ts` | API | 16 | Thin email-normalized position lookup transport. |
| `src/app/api/autopay/create-subscription/route.ts` | API | 18 | Validated subscription transport delegating customer, provider and persistence logic. |
| `src/app/api/autopay/verify-subscription/route.ts` | API | 17 | Callback input validation and subscription payment verification transport. |
| `src/app/api/autopay/webhook/route.ts` | API | 15 | Raw-body webhook transport retaining missing-signature and outer error responses. |
| `src/app/api/blog/[id]/route.ts` | API | 44 | Thin blog read/update/delete transport delegating view increment and publication state. |
| `src/app/api/blog/route.ts` | API | 33 | Thin blog list/create transport delegating pagination, filters and slug checks. |
| `src/app/api/certificates/route.ts` | API | 36 | List role/member-scoped certificates; admins issue numbered QR certificates and notify recipient. |
| `src/app/api/chat/route.ts` | API | 36 | Thin live-chat polling and message-send transport delegating access and duplicate recovery. |
| `src/app/api/chat/session/route.ts` | API | 25 | Thin staff live-session start/stop and recent-session listing transport. |
| `src/app/api/contact/route.ts` | API | 37 | Thin public contact submission and staff message-listing transport. |
| `src/app/api/crowdfunding/[id]/route.ts` | API | 38 | Thin admin campaign update/delete transport delegating whitelisted coercions and writes. |
| `src/app/api/crowdfunding/route.ts` | API | 30 | Thin campaign list/create transport delegating queries and default coercions. |
| `src/app/api/dashboard/stats/route.ts` | API | 12 | Staff dashboard counters, recent records and grouped/monthly donation data. |
| `src/app/api/donations/create-order/route.ts` | API | 18 | Validated order transport delegating eligibility, Razorpay creation and pending donation writes. |
| `src/app/api/donations/route.ts` | API | 15 | Authenticated donation listing transport delegating fresh member access and queries. |
| `src/app/api/donations/verify/route.ts` | API | 17 | Payment input validation and verification transport with original error responses. |
| `src/app/api/downloads/[id]/route.ts` | API | 33 | Thin admin update/delete and public download-counter PATCH transport. |
| `src/app/api/downloads/route.ts` | API | 26 | Thin download document list/create transport delegating visibility, category and validation. |
| `src/app/api/events/[id]/registrations/route.ts` | API | 36 | Validate registration and guard participant reads; delegate event workflows. |
| `src/app/api/events/[id]/route.ts` | API | 53 | Guard event detail/update/delete and map database conflicts to responses. |
| `src/app/api/events/route.ts` | API | 36 | Guard and validate event list/creation requests, then delegate workflows. |
| `src/app/api/gallery/albums/[id]/route.ts` | API | 22 | Thin admin gallery album update/delete transport delegating writes and invalidation. |
| `src/app/api/gallery/albums/route.ts` | API | 23 | Thin gallery album list/create transport delegating visibility, counts and slug checks. |
| `src/app/api/gallery/photos/[id]/route.ts` | API | 12 | Thin admin gallery photo delete transport delegating deletion and invalidation. |
| `src/app/api/gallery/photos/route.ts` | API | 26 | Thin gallery photo list/create transport delegating required albumId and order defaults. |
| `src/app/api/generate-certificate/route.ts` | API | 22 | Admins prepare download-only metadata, resolving recipient name; no certificate insertion. |
| `src/app/api/id-cards/route.ts` | API | 31 | List role-scoped cards; admins/approved members issue, deactivate old cards, generate QR and email. |
| `src/app/api/members/[id]/approve/route.ts` | API | 18 | Admin approval handler retaining fresh caller check before body parsing. |
| `src/app/api/members/[id]/route.ts` | API | 55 | Thin owner/staff detail, validated update and deletion handlers. |
| `src/app/api/members/me/route.ts` | API | 31 | Authenticated own-profile read and photo-only update handlers. |
| `src/app/api/members/route.ts` | API | 37 | Thin staff member list/admin creation transport; retains auth, validation and response shapes. |
| `src/app/api/partners/applications/[id]/route.ts` | API | 19 | Thin admin partner status transition handler delegating update and invalidation. |
| `src/app/api/partners/apply/route.ts` | API | 42 | Thin rate-limited multipart partner application handler delegating upload and order creation. |
| `src/app/api/partners/route.ts` | API | 23 | Thin admin curated partner settings handler delegating save and invalidation. |
| `src/app/api/partners/verify/route.ts` | API | 20 | Thin partner payment verification handler delegating signature check and confirmation. |
| `src/app/api/public/recent-donations/route.ts` | API | 12 | Dynamic public feed, raised total, unique supporters and approved member count. |
| `src/app/api/receipts/[receiptNumber]/email/route.ts` | API | 21 | Staff resend receipt to optional target email with generated PDF attachment. |
| `src/app/api/receipts/[receiptNumber]/pdf/route.ts` | API | 28 | PDF attachment for staff or matching completed-payment ID, with private cache headers. |
| `src/app/api/receipts/[receiptNumber]/route.ts` | API | 18 | Staff receipt detail with member/referrer projection and legacy field fallbacks. |
| `src/app/api/receipts/route.ts` | API | 47 | Staff list/filter receipts; create completed manual donation. |
| `src/app/api/register/captcha/route.ts` | API | 7 | Return signed arithmetic CAPTCHA challenge. |
| `src/app/api/register/route.ts` | API | 20 | Thin signup transport; delegates validation/protection/account workflow to registration logic. |
| `src/app/api/site-settings/route.ts` | API | 31 | Thin fresh site-settings read and admin bulk-update transport. |
| `src/app/api/team/[id]/route.ts` | API | 27 | Thin admin team member update/delete transport delegating validation and invalidation. |
| `src/app/api/team/route.ts` | API | 33 | Thin team list/create transport delegating visibility, category filter and invalidation. |
| `src/app/api/test-email/route.ts` | API | 33 | Test environment only test-email transport delegating Resend dispatch. |
| `src/app/api/upload/route.ts` | API | 13 | Thin authenticated Cloudinary upload-signature transport. |
| `src/app/globals.css` | UI | 6 | Global stylesheet importing Tailwind v4, theme tokens, utilities and editor prose. |
| `src/app/interior-theme.css` | UI | 163 | Interior theme stylesheet importing standalone/workspace surfaces. |
| `src/app/styles/theme-tokens.css` | UI | 144 | Brand CSS variables, dark theme tokens and Tailwind v4 @theme definitions. |
| `src/app/styles/base-utilities.css` | UI | 98 | Base resets, keyframes, glassmorphism, scrollbar, print and accessibility styles. |
| `src/app/styles/editor-prose.css` | UI | 85 | Tiptap rich text editor and blog preview prose styles. |
| `src/app/styles/interior-surfaces.css` | UI | 63 | Standalone, auth, site-state and workspace surface theme styles. |
| `src/app/layout.tsx` | UI | 117 | Root document, metadata, fonts and global providers. |
| `src/app/loading.tsx` | UI | 12 | Application loading fallback. |
| `src/app/not-found.tsx` | UI | 31 | Application 404 screen. |
| `src/app/robots.ts` | Logic | 8 | Crawler rules and sitemap location. |
| `src/app/sitemap.ts` | Logic | 8 | Sitemap route delegating published blog and visible album entries to sitemap logic. |
| `src/components/auth/LoginForm.tsx` | UI | 167 | Credential login, position lookup and post-login navigation. |
| `src/components/auth/RegisterForm.tsx` | UI | 117 | Signup form wiring CAPTCHA loading, submission and section views. |
| `src/components/dashboard/AdminSidebar.tsx` | UI | 46 | Admin Sidebar UI component. |
| `src/components/dashboard/AdminWorkspace.tsx` | UI | 40 | Admin Workspace UI component. |
| `src/components/dashboard/CompanyRequestQueue.tsx` | UI | 16 | Company request workspace wrapping partnership applications. |
| `src/components/dashboard/DashboardHeader.tsx` | UI | 88 | Dashboard Header UI component. |
| `src/components/dashboard/EventEditor.tsx` | UI | 72 | Event create/edit form wiring IST hydration, validation and submission. |
| `src/components/dashboard/LiveChatBox.tsx` | UI | 68 | Thin live-chat orchestrator connecting polling, messaging and view components. |
| `src/components/dashboard/MemberSidebar.tsx` | UI | 92 | Member Sidebar UI component. |
| `src/components/dashboard/MembersClient.tsx` | UI | 74 | Thin member management orchestrator composing filters, table and details dialog. |
| `src/components/dashboard/OfflineIDCardGenerator.tsx` | UI | 62 | Offline ID card header, form and shared preview canvas composition. |
| `src/components/dashboard/PartnerApplications.tsx` | UI | 45 | Partner Applications UI component. |
| `src/components/dashboard/PartnersEditor.tsx` | UI | 129 | Partners editor delegating validation, ordering and PUT persistence to partner-ui logic. |
| `src/components/dashboard/ReceiptsClient.tsx` | UI | 75 | Thin receipt management orchestrator composing filters, dialogs and table. |
| `src/components/dashboard/RichTextEditor.tsx` | UI | 129 | Tiptap editor extensions, image upload and status bar delegating toolbar UI. |
| `src/components/dashboard/WorkspaceMotion.tsx` | UI | 42 | Workspace Motion UI component. |
| `src/components/dashboard/admin-navigation.ts` | Logic | 34 | Role-aware workspace navigation and route matching. |
| `src/components/dashboard/cms/CMSAboutEditor.tsx` | UI | 47 | CMSAbout editor delegating load/save and fields to shared CMS helpers. |
| `src/components/dashboard/cms/CMSContactEditor.tsx` | UI | 35 | CMSContact editor delegating load/save and fields to shared CMS helpers. |
| `src/components/dashboard/cms/CMSDonateEditor.tsx` | UI | 37 | CMSDonate editor delegating load/save and fields to shared CMS helpers. |
| `src/components/dashboard/cms/CMSGeneralEditor.tsx` | UI | 62 | CMSGeneral editor wiring signature upload, section saves and general cards. |
| `src/components/dashboard/cms/CMSHomeEditor.tsx` | UI | 52 | CMSHome editor wiring section saves and homepage tab panels. |
| `src/components/dashboard/overview/AdminOverview.tsx` | UI | 60 | Thin overview composition assembling KPI, chart, queue and activity sections. |
| `src/components/member/CertificateDownloadButton.tsx` | UI | 131 | Certificate Download Button UI component. |
| `src/components/member/CertificatePreviewDialog.tsx` | UI | 63 | Certificate Preview Dialog UI component. |
| `src/components/member/ReferralLinkCard.tsx` | UI | 60 | Referral Link Card UI component. |
| `src/components/providers/AuthProvider.tsx` | UI | 8 | NextAuth client session context provider. |
| `src/components/providers/ToastProvider.tsx` | UI | 19 | Application toast notification provider. |
| `src/components/public/AnnouncementBar.module.css` | UI | 119 | Announcement Bar stylesheet for associated UI. |
| `src/components/public/AnnouncementBar.tsx` | UI | 111 | Announcement Bar UI component. |
| `src/components/public/AutopayForm.tsx` | UI | 128 | Recurring donation form wiring prefill, autopay payloads and payment flow hook. |
| `src/components/public/ContactForm.tsx` | UI | 108 | Contact Form UI component. |
| `src/components/public/DonateForm.tsx` | UI | 169 | One-time donation form wiring prefill, sessionStorage, payloads and payment flow hook. |
| `src/components/public/DonatePageContent.tsx` | UI | 39 | One-time/autopay tabs, referral and stored donation context. |
| `src/components/public/DonationSuccess.module.css` | UI | 84 | Donation Success stylesheet for associated UI. |
| `src/components/public/DonationSuccess.tsx` | UI | 45 | Donation Success UI component. |
| `src/components/public/DonationToggle.tsx` | UI | 85 | Donation Toggle UI component. |
| `src/components/public/EventPopup.tsx` | UI | 23 | Event popup selection and visitor dismissal tracking. |
| `src/components/public/EventPopupDialog.tsx` | UI | 115 | Event popup modal managing dialog lifecycle, registration and views. |
| `src/components/public/Footer.tsx` | UI | 198 | Footer UI component. |
| `src/components/public/InteriorMotion.tsx` | UI | 86 | Interior Motion UI component. |
| `src/components/public/Navbar.tsx` | UI | 181 | Navbar UI component. |
| `src/components/public/PolicyPageShell.tsx` | UI | 196 | Policy Page Shell UI component. |
| `src/components/public/TaxBenefitChoice.tsx` | UI | 23 | Tax Benefit Choice UI component. |
| `src/components/public/WhatsAppFloatButton.tsx` | UI | 29 | Whats App Float Button UI component. |
| `src/components/public/home/AboutBrief.tsx` | UI | 175 | About Brief UI component. |
| `src/components/public/home/CausesSection.tsx` | UI | 104 | Causes Section UI component. |
| `src/components/public/home/CrowdfundingCard.tsx` | UI | 81 | Crowdfunding Card UI component. |
| `src/components/public/home/DonateCTA.tsx` | UI | 90 | Donate CTA UI component. |
| `src/components/public/home/EventsComplianceSection.tsx` | UI | 134 | Upcoming camps and statutory compliance view reading from eventsComplianceData. |
| `src/components/public/home/HeroSection.module.css` | UI | 106 | Hero surface and arch cutout deck styles. |
| `src/components/public/home/HeroSection.tsx` | UI | 77 | Homepage hero composition assembling HeroHighlights and HeroGalleryShowcase. |
| `src/components/public/home/HeroGalleryShowcase.tsx` | UI | 192 | Animated layered arch cutout gallery deck with swipe, tap, keyboard and auto-cycle. |
| `src/components/public/home/HomeDesign.module.css` | UI | 64 | Shared homepage section, donation panel, events/compliance and onboarding styles. |
| `src/components/public/home/HomeMotion.tsx` | UI | 79 | Lenis scrolling and homepage element reveal animations. |
| `src/components/public/home/HomeSections.module.css` | UI | 106 | Home Sections stylesheet for associated UI. |
| `src/components/public/home/OnboardingSection.tsx` | UI | 198 | Onboarding Section UI component. |
| `src/components/public/home/PartnerApplicationButton.tsx` | UI | 24 | Lazy-load and open partnership application dialog. |
| `src/components/public/home/PartnerApplicationForm.tsx` | UI | 86 | Multipart partnership application and optional paid checkout delegating to partner-ui logic. |
| `src/components/public/home/PartnersSection.module.css` | UI | 66 | Partners Section stylesheet for associated UI. |
| `src/components/public/home/PartnersSection.tsx` | UI | 72 | Partners Section UI component. |
| `src/components/public/home/QuickDonationSection.tsx` | UI | 134 | Quick donation controls and sessionStorage/URL handoff delegating form and data. |
| `src/components/public/home/SacredPillarsSection.module.css` | UI | 75 | Sacred Pillars Section stylesheet for associated UI. |
| `src/components/public/home/SacredPillarsSection.tsx` | UI | 41 | Sacred Pillars Section UI component. |
| `src/components/public/home/SevaInActionSection.tsx` | UI | 102 | Seva in Action tabbed field chronicles view reading from sevaChroniclesData. |
| `src/components/public/home/TeamPreview.tsx` | UI | 120 | Team preview carousel shell delegating state to useTeamCarousel and TeamMemberCard. |
| `src/components/public/home/TestimonialsSection.tsx` | UI | 123 | Testimonials Section UI component. |
| `src/components/public/home/crowdfundingData.ts` | UI | 85 | Static cause definitions for homepage crowdfunding cards. |
| `src/components/public/home/homeFonts.ts` | UI | 20 | Local Manrope and EB Garamond font declarations. |
| `src/components/ui/accordion.tsx` | UI | 66 | Reusable accordion UI primitive and styling. |
| `src/components/ui/alert-dialog.tsx` | UI | 196 | Reusable alert dialog UI primitive and styling. |
| `src/components/ui/avatar.tsx` | UI | 109 | Reusable avatar UI primitive and styling. |
| `src/components/ui/badge.tsx` | UI | 48 | Reusable badge UI primitive and styling. |
| `src/components/ui/button.tsx` | UI | 64 | Reusable button UI primitive and styling. |
| `src/components/ui/card.tsx` | UI | 92 | Reusable card UI primitive and styling. |
| `src/components/ui/checkbox.tsx` | UI | 32 | Reusable checkbox UI primitive and styling. |
| `src/components/ui/cloudinary-upload-button.tsx` | UI | 63 | File-input button using shared Cloudinary upload helper. |
| `src/components/ui/command.tsx` | UI | 184 | Reusable command UI primitive and styling. |
| `src/components/ui/dialog.tsx` | UI | 158 | Reusable dialog UI primitive and styling. |
| `src/components/ui/dropdown-menu.tsx` | UI | 111 | Reusable dropdown menu root, trigger, content and item primitives. |
| `src/components/ui/dropdown-menu-items.tsx` | UI | 175 | Reusable dropdown menu checkbox, radio, label, separator and submenu primitives. |
| `src/components/ui/form.tsx` | UI | 167 | Reusable form UI primitive and styling. |
| `src/components/ui/image-preload.tsx` | UI | 13 | Responsive image preload using shared delivery strategy. |
| `src/components/ui/input.tsx` | UI | 21 | Reusable input UI primitive and styling. |
| `src/components/ui/label.tsx` | UI | 24 | Reusable label UI primitive and styling. |
| `src/components/ui/popover.tsx` | UI | 89 | Reusable popover UI primitive and styling. |
| `src/components/ui/progress.tsx` | UI | 31 | Reusable progress UI primitive and styling. |
| `src/components/ui/radio-group.tsx` | UI | 45 | Reusable radio group UI primitive and styling. |
| `src/components/ui/scroll-area.tsx` | UI | 58 | Reusable scroll area UI primitive and styling. |
| `src/components/ui/select.tsx` | UI | 190 | Reusable select UI primitive and styling. |
| `src/components/ui/separator.tsx` | UI | 28 | Reusable separator UI primitive and styling. |
| `src/components/ui/sheet.tsx` | UI | 143 | Reusable sheet UI primitive and styling. |
| `src/components/ui/site-image.tsx` | UI | 19 | Image wrapper selecting Cloudinary loader or Next optimization. |
| `src/components/ui/skeleton.tsx` | UI | 13 | Reusable skeleton UI primitive and styling. |
| `src/components/ui/sonner.tsx` | UI | 40 | Reusable sonner UI primitive and styling. |
| `src/components/ui/switch.tsx` | UI | 35 | Reusable switch UI primitive and styling. |
| `src/components/ui/table.tsx` | UI | 116 | Reusable table UI primitive and styling. |
| `src/components/ui/tabs.tsx` | UI | 91 | Reusable tabs UI primitive and styling. |
| `src/components/ui/textarea.tsx` | UI | 18 | Reusable textarea UI primitive and styling. |
| `src/components/ui/tooltip.tsx` | UI | 57 | Reusable tooltip UI primitive and styling. |
| `src/emails/CertificateIssued.tsx` | UI | 63 | Certificate Issued React email template. |
| `src/emails/DonationReceipt.tsx` | UI | 96 | Donation Receipt React email template. |
| `src/emails/IDCardIssued.tsx` | UI | 68 | IDCard Issued React email template. |
| `src/emails/MemberApproval.tsx` | UI | 92 | Member Approval React email template. |
| `src/emails/WelcomeEmail.tsx` | UI | 81 | Welcome Email React email template. |
| `src/hooks/usePaymentFlow.ts` | Logic | 103 | Payment lifecycle hook delegating state transitions and SDK loading to payment-flow logic. |
| `src/lib/cloudinary-upload.ts` | Logic | 28 | Browser signed Cloudinary image-upload sequence. |
| `src/lib/image-delivery.ts` | Logic | 41 | Cloudinary loader/URL and Next optimizer strategy. |
| `src/lib/utils.ts` | Logic | 6 | Duplicate cn class merger; root lib/utils.ts wins @/lib/utils resolution. |
| `src/middleware.ts` | Logic | 26 | Token-based dashboard role/access redirects and route matcher. |
| `src/types/next-auth.d.ts` | Types | 3 | Reconciled NextAuth type augmentation referencing root types/next-auth.d.ts. |
| `tests/admin-navigation.test.ts` | Logic | 35 | admin navigation regression tests using node:test. |
| `tests/api-performance.test.ts` | Logic | 91 | api performance regression tests using node:test. |
| `tests/auth-performance.test.ts` | Logic | 52 | auth performance regression tests using node:test. |
| `tests/dashboard-series.test.ts` | Logic | 37 | dashboard series regression tests using node:test. |
| `tests/donation-80g.test.ts` | Logic | 41 | donation 80g regression tests using node:test. |
| `tests/events.test.ts` | Logic | 108 | events regression tests using node:test. |
| `tests/image-delivery.test.ts` | Logic | 48 | image delivery regression tests using node:test. |
| `tests/partners.test.ts` | Logic | 26 | partners regression tests using node:test. |
| `tests/issuance-routes.test.ts` | Logic | 61 | Certificate/card route ordering, approval and download-only regressions. |
| `tests/receipt-document.test.ts` | Logic | 33 | Receipt PDF/email defaults, reference priority and date mapping regressions. |
| `tests/receipt-payment-mark.test.ts` | Logic | 20 | receipt payment mark regression tests using node:test. |
| `tsconfig.json` | Config | 43 | Strict TypeScript compilation and ordered root/src import aliases. |
| `types/index.ts` | Types | 2 | Compatibility barrel re-exporting core and content domain types. |
| `types/next-auth.d.ts` | Types | 33 | NextAuth session/JWT type augmentation. |
| `vercel.json` | Config | 4 | Vercel deployment configuration. |
| `src/types/logic.ts` | Types | 21 | Shared DB client and explicit compatibility option contracts. |
| `src/logic/members.ts` | Logic | 28 | Member email/ownership queries and shared approval counts. |
| `src/logic/users.ts` | Logic | 38 | User email/position lookup, password verification and cost-12 password updates. |
| `src/logic/referrals.ts` | Logic | 10 | Referral code lookup with caller-owned invalid/self-referral policies. |
| `src/logic/member-ids.ts` | Logic | 20 | Transaction-injected member ID allocation with public/admin compatibility. |
| `src/logic/receipt-list.ts` | Logic | 56 | Filter, query and serialize paginated staff receipts. |
| `src/logic/id-card-issuance.ts` | Logic | 50 | List role-scoped cards and issue with deactivation, expiry, QR and email. |
| `src/logic/issuance-access.ts` | Logic | 14 | Shared role and fresh approval scope for certificate and card lists. |
| `src/logic/certificate-numbers.ts` | Logic | 8 | Preserve issued and download certificate numbering formats. |
| `src/logic/certificate-issuance.ts` | Logic | 51 | List, issue and prepare download-only certificates. |
| `src/logic/receipt-document.ts` | Logic | 50 | Shared receipt document projection, PDF fields and email payload. |
| `src/logic/receipt-document-actions.ts` | Logic | 33 | PDF authorization and receipt email delivery workflows. |
| `src/logic/receipt-detail.ts` | Logic | 25 | Project and serialize staff receipt detail. |
| `src/types/issuance.ts` | Types | 15 | Shared certificate, card and listing operation contracts. |
| `src/types/receipts.ts` | Types | 25 | Receipt list and manual operation contracts. |
| `src/logic/receipt-manual.ts` | Logic | 86 | Resolve manual donation attribution, persist and serialize the receipt. |
| `src/logic/receipts.ts` | Logic | 17 | Projected receipt lookup and sequence numbering. |
| `src/logic/events.ts` | Logic | 81 | Open-event queries, legacy null-endDate fallback and public layout/events/donate reads. |
| `src/logic/event-records.ts` | Logic | 65 | List, read, create, update and protected-delete events with India-time conversion. |
| `src/logic/event-registrations.ts` | Logic | 32 | Open-event registration deduplication and paid/unpaid participant queries. |
| `src/logic/autopay.ts` | Logic | 35 | Shared recurring-payment duplicate lookup, mapping and receipt/donation persistence. |
| `src/logic/dashboard.ts` | Logic | 59 | Dashboard query orchestration and unchanged monthly SQL. |
| `src/logic/public-donations.ts` | Logic | 32 | Public donation summary with shared fresh approval count. |
| `src/logic/member-access.ts` | Logic | 12 | Fresh approved-member lookup using shared member query. |
| `tests/logic-queries.test.ts` | Logic | 77 | Query projection/normalization, ID retries, receipt sequencing and event compatibility regressions. |
| `tests/logic-autopay.test.ts` | Logic | 38 | Recurring-payment mapping and duplicate-lookup compatibility regressions. |
| `tests/member-route-harness.ts` | Logic | 83 | Isolated route characterization loader with mocked DB/auth/security/email providers. |
| `tests/member-routes.test.ts` | Logic | 79 | Signup/member route response, auth, query ordering and email outcome regressions. |
| `src/types/member-creation.ts` | Types | 23 | Shared member creation inputs, account results and operation responses. |
| `src/logic/member-account.ts` | Logic | 56 | Shared transaction writes, donation linking and public/admin conflict retries. |
| `src/logic/registration-protection.ts` | Logic | 30 | Signup validation, honeypot/CAPTCHA checks and rate-limit attempt logging. |
| `src/logic/registration.ts` | Logic | 50 | Public signup orchestration with referral lookup and welcome-email outcomes. |
| `src/logic/member-admin-creation.ts` | Logic | 38 | Admin member defaults, exact-email duplicate checks and creation outcomes. |
| `src/logic/member-list.ts` | Logic | 34 | Staff member filters, projections and paginated database reads. |
| `tests/member-creation-errors.test.ts` | Logic | 101 | Signup/member validation, duplicate, retry, malformed JSON and admin default compatibility checks. |
| `src/logic/member-profile-queries.ts` | Logic | 43 | Owner/staff identity projections and own-profile/active-card lookups. |
| `src/logic/member-profile-updates.ts` | Logic | 51 | Owner/admin member updates and transactional profile-photo synchronization. |
| `src/logic/member-deletion.ts` | Logic | 32 | Protected account checks, deactivation and permanent deletion preserving donations. |
| `src/logic/member-approval.ts` | Logic | 33 | Fresh admin access check, approval/rejection writes and notifications. |
| `src/types/member-profile.ts` | Types | 15 | Shared member update/image schemas and profile/approval contracts. |
| `tests/member-profile-harness.ts` | Logic | 96 | Isolated profile route loader with recorded DB, transaction and notification effects. |
| `tests/member-profile-scenarios.ts` | Logic | 42 | Profile, approval and deletion compatibility scenarios including failures. |
| `tests/member-profile-routes.test.ts` | Logic | 12 | Compare profile routes with captured pre-extraction responses and ordered effects. |
| `tests/member-profile-baseline.json` | Config | 90 | Original profile-route characterization results with mocked providers. |
| `src/types/donations.ts` | Types | 36 | Shared one-time donation input/result, target, metadata and payment-record contracts. |
| `src/logic/donations.ts` | Logic | 79 | Fresh member approval, donation scopes/search/status, paginated queries and admin 80G ledger. |
| `src/logic/donation-order-target.ts` | Logic | 29 | Active campaign and strict open-event eligibility, minimum amount and purpose mapping. |
| `src/logic/donation-order.ts` | Logic | 58 | Receipt allocation, Razorpay order, shared attribution queries and pending donation persistence. |
| `src/logic/donation-payment.ts` | Logic | 53 | Payment lookup, crowdfunding notes parsing and guarded transactional completion/campaign increment. |
| `src/logic/donation-verification.ts` | Logic | 42 | Signature verification, idempotent responses and post-commit receipt notification. |
| `tests/donation-route-harness.ts` | Logic | 100 | Isolated donation route loader with recorded DB, Razorpay and notification effects. |
| `tests/donation-route-scenarios.ts` | Logic | 74 | One-time donation listing, order and verification success/error/duplicate scenarios. |
| `tests/donation-routes.test.ts` | Logic | 13 | Compare donation routes with original responses and ordered provider/database calls. |
| `tests/donation-route-baseline.json` | Config | 70 | Original donation route characterization results with fixed time and mocked providers. |
| `tests/autopay-route-providers.ts` | Logic | 80 | Isolated autopay DB/provider mocks recording callback context, transactions and notifications. |
| `tests/autopay-route-harness.ts` | Logic | 64 | Autopay characterization loader with real HMAC signatures and restored isolated environment. |
| `tests/autopay-route-scenarios.ts` | Logic | 106 | Customer reuse/recovery, callback and webhook success/error/duplicate characterization scenarios. |
| `tests/autopay-routes.test.ts` | Logic | 35 | Verify checkout, replay, charge failure and provider ordering. |
| `tests/autopay-route-baseline.json` | Config | 119 | Original autopay characterization results with fixed time and isolated providers. |
| `src/types/autopay.ts` | Types | 28 | Shared autopay inputs/results, provider DTOs, webhook payload and notification contracts. |
| `src/logic/autopay-provider.ts` | Logic | 62 | Typed callback adapter and Razorpay plan/subscription payload construction. |
| `src/logic/autopay-customer.ts` | Logic | 48 | Stored-customer reuse, provider duplicate recovery and fallback customer lookup. |
| `src/logic/autopay-creation.ts` | Logic | 52 | Normalized subscription creation, shared member/referral attribution and DB persistence. |
| `src/logic/autopay-signatures.ts` | Logic | 20 | Subscription hex-HMAC and raw webhook text-HMAC verification with legacy encodings. |
| `src/logic/autopay-callback.ts` | Logic | 19 | Validate checkout signature without posting funds. |
| `src/logic/autopay-webhook-input.ts` | Logic | 20 | Webhook secret/signature validation before JSON parsing with original errors. |
| `src/logic/autopay-webhook.ts` | Logic | 59 | Partner recovery, event deduplication, transaction orchestration and post-commit receipt email. |
| `src/logic/autopay-webhook-events.ts` | Logic | 42 | If/else webhook dispatch and guarded subscription status transitions. |
| `src/logic/autopay-webhook-charge.ts` | Logic | 34 | Validated charge posting, duplicate checks and provider schedule updates. |
| `src/types/partners.ts` | Types | 19 | Shared partner verification, status transition and application contracts. |
| `src/logic/partners.ts` | Logic | 53 | Curated partner persistence, listing invalidation, homepage and admin partners data. |
| `src/logic/partner-payments.ts` | Logic | 41 | Order signature verification and idempotent captured partner payment confirmation. |
| `src/logic/partner-applications.ts` | Logic | 73 | Partner application rate limits, logo upload, order creation and guarded transitions. |
| `tests/partner-routes.test.ts` | Logic | 154 | Partner settings, application, payment verification and status transition regressions. |
| `src/types/chat.ts` | Types | 9 | Shared chat message input and operation result contracts. |
| `src/logic/chat-access.ts` | Logic | 26 | Participant fresh-approval access and staff role checks for live chat. |
| `src/logic/chat.ts` | Logic | 107 | Cursor message queries, clientId duplicate recovery and live-session lifecycle. |
| `tests/chat-routes.test.ts` | Logic | 125 | Chat cursor, clientId recovery, staff policy and session lifecycle regressions. |
| `src/logic/announcements.ts` | Logic | 71 | Announcement active-window queries, create/update date mapping and CRUD writes. |
| `tests/announcement-routes.test.ts` | Logic | 96 | Announcement admin flag, date-window filtering, date mapping and CRUD regressions. |
| `src/logic/crowdfunding.ts` | Logic | 74 | Campaign listing, create/update coercions, whitelisting and CRUD writes. |
| `tests/crowdfunding-routes.test.ts` | Logic | 103 | Crowdfunding unfiltered listing, coercions, whitelisting and error regressions. |
| `src/logic/blog.ts` | Logic | 117 | Blog post queries, view increment, slug checks, publication writes and cached public slug read. |
| `tests/blog-routes.test.ts` | Logic | 93 | Blog admin flag, slug error, publication timestamps and pre-increment view regressions. |
| `src/logic/hero-gallery.ts` | Logic | 120 | Pure hero gallery cutout crop URL, deck pose, transitions and wrap helpers. |
| `src/logic/gallery.ts` | Logic | 129 | Gallery album/photo CRUD, invalidation, public album and hero gallery reads. |
| `tests/gallery-album-routes.test.ts` | Logic | 92 | Gallery album visibility, counts, ordering, cascading deletion and invalidation regressions. |
| `tests/gallery-photo-routes.test.ts` | Logic | 73 | Gallery photo required albumId, default displayOrder, deletion and invalidation regressions. |
| `tests/hero-gallery.test.ts` | Logic | 91 | Hero gallery index wrap, deck cards, reduced motion and cutout URL regressions. |
| `src/logic/team.ts` | Logic | 70 | Team listing, CRUD/invalidation and public team photo sanitization/reads. |
| `tests/team-routes.test.ts` | Logic | 85 | Team category/visibility/admin flag, ordering, validation and invalidation regressions. |
| `src/logic/downloads.ts` | Logic | 58 | Download document CRUD, counter increment, invalidation and public visible reads. |
| `tests/download-routes.test.ts` | Logic | 92 | Downloads visibility, category/admin flag, counter PATCH and CRUD regressions. |
| `src/logic/settings.ts` | Logic | 29 | Fresh API site-settings queries and bulk update delegation with invalidation. |
| `src/logic/contact.ts` | Logic | 41 | Contact message creation and staff paginated isRead-filtered listing. |
| `tests/settings-contact-routes.test.ts` | Logic | 85 | Site-settings keys/prefix/POST and contact read-filter/staff regressions. |
| `src/logic/captcha.ts` | Logic | 5 | Arithmetic CAPTCHA challenge helper preserving lib/security exports. |
| `tests/auth-adjacent-routes.test.ts` | Logic | 89 | Password change, position lookup and CAPTCHA challenge regressions. |
| `src/logic/upload.ts` | Logic | 23 | Server-side Cloudinary upload signature configuration and generation. |
| `src/logic/test-email.ts` | Logic | 14 | Resend test-email client and payload dispatch helper. |
| `tests/provider-summary-routes.test.ts` | Logic | 120 | Upload signing, test-email and dashboard/public-summary facade regressions. |
| `src/logic/auth.ts` | Logic | 64 | Credential authentication and JWT token status refresh queries. |
| `src/logic/auth-redirect.ts` | Logic | 11 | Edge-safe authenticated redirect path resolution for middleware. |
| `tests/auth-boundaries.test.ts` | Logic | 65 | NextAuth handler exports, middleware redirect and credential auth regressions. |
| `src/logic/member-screens.ts` | Logic | 88 | Member layout, dashboard, donations and certificates server query helpers. |
| `src/components/member/MemberDashboardSummary.tsx` | UI | 145 | Member dashboard welcome banner, stats cards and referral summary views. |
| `src/components/member/MemberDashboardActivity.tsx` | UI | 135 | Member dashboard referral links, recent donations, certificates and quick links. |
| `tests/member-screens.test.ts` | Logic | 82 | Member screen query scopes, limits and completed-donation filter regressions. |
| `src/logic/referral-screens.ts` | Logic | 141 | Admin and member referral summary queries, link builders and aggregations. |
| `src/components/admin/AdminReferralStatsCards.tsx` | UI | 38 | Admin referral summary metric cards. |
| `src/components/admin/AdminReferralTables.tsx` | UI | 123 | Admin referral leaderboard, payment ledger and member registration tables. |
| `src/components/member/MemberReferralSummary.tsx` | UI | 85 | Member referral link cards, summary stats and referrer card. |
| `src/components/member/MemberReferralTables.tsx` | UI | 112 | Member referred-members, self-donations and referral-donations tables. |
| `tests/referral-screens.test.ts` | Logic | 121 | Referral screen summary, limits, completed-only totals and link format regressions. |
| `src/types/admin-overview.ts` | Types | 61 | Admin overview data, series, campaign, event and activity contracts. |
| `src/logic/admin-overview.ts` | Logic | 142 | UTC-aligned admin overview queries, active-pending count and INR aggregations. |
| `src/components/dashboard/overview/overview-formatters.ts` | Logic | 36 | INR currency, compact number, IST date/time formatters and source colors. |
| `src/components/dashboard/overview/OverviewShared.tsx` | UI | 42 | Shared overview panel heading and empty-state components. |
| `src/components/dashboard/overview/OverviewHeaderAndToolbar.tsx` | UI | 60 | Overview hero header, range switcher toolbar and footer. |
| `src/components/dashboard/overview/OverviewMetricsSection.tsx` | UI | 56 | Top four KPI cards with period-over-period change indicators. |
| `src/components/dashboard/overview/OverviewDonationChart.tsx` | UI | 154 | Interactive SVG donation trend chart and UTC bucket table. |
| `src/components/dashboard/overview/OverviewAttentionAndSources.tsx` | UI | 100 | Needs-attention queue and donation source donut breakdown. |
| `src/components/dashboard/overview/OverviewCommunityGrowth.tsx` | UI | 52 | Stacked bar chart of approved vs pending registrations. |
| `src/components/dashboard/overview/OverviewCampaignsAndEvents.tsx` | UI | 69 | Active crowdfunding campaign progress and upcoming events panels. |
| `src/components/dashboard/overview/OverviewActivityAndSupporting.tsx` | UI | 88 | Recent donations, recent members and bottom supporting insights strip. |
| `src/components/dashboard/overview/OverviewLayout.module.css` | UI | 110 | Ordered layout, header, toolbar and footer styles with motion rules. |
| `src/components/dashboard/overview/OverviewPanel.module.css` | UI | 70 | Shared overview panel, heading and empty-state styles. |
| `src/components/dashboard/overview/OverviewMetrics.module.css` | UI | 94 | KPI metric card grid and hover-motion styles. |
| `src/components/dashboard/overview/OverviewCharts.module.css` | UI | 65 | Donation line chart, UTC table and community bar chart styles. |
| `src/components/dashboard/overview/OverviewAttentionSources.module.css` | UI | 48 | Needs-attention queue and source donut styles. |
| `src/components/dashboard/overview/OverviewCampaignsEvents.module.css` | UI | 48 | Campaign progress cards and upcoming events list styles. |
| `src/components/dashboard/overview/OverviewActivitySupporting.module.css` | UI | 64 | Recent activity rows and supporting insights strip styles. |
| `tests/admin-overview.test.ts` | Logic | 94 | Admin overview UTC boundaries, INR filters, active-pending and role gating regressions. |
| `tests/admin-data-screens.test.ts` | Logic | 91 | Admin donations 80G ledger, certificates and ID cards query regressions. |
| `src/logic/id-card-export.ts` | Logic | 116 | Browser-safe ID card export geometry, QR payload and DOM-to-PDF helpers. |
| `src/components/dashboard/IDCardPreviewCanvas.tsx` | UI | 124 | Shared dual-sided Front/Back ID card preview canvas. |
| `src/hooks/useOfflineIDCard.ts` | Logic | 180 | Offline ID card form state, QR generation, persistence and PDF export hook. |
| `src/components/dashboard/OfflineIDCardForm.tsx` | UI | 96 | Offline ID card member details and photo upload form. |
| `src/hooks/useMemberIDCard.ts` | Logic | 96 | Member ID card profile/signature loading, self-issuance and PDF export hook. |
| `src/components/member/MemberIDCardViews.tsx` | UI | 92 | Member ID card about panel and approval-gated empty state. |
| `src/types/members-ui.ts` | Types | 102 | Member list/detail UI types, edit form mapping and update payload builders. |
| `src/hooks/useMembersManagement.ts` | Logic | 140 | Member list fetch, approval review, details editing and deletion hook. |
| `src/components/dashboard/MembersFiltersAndTable.tsx` | UI | 143 | Member search/status filters, paginated table and row action menus. |
| `src/components/dashboard/MemberDetailsDialog.tsx` | UI | 111 | Member profile view/edit modal dialog and activity summary. |
| `tests/id-card-export.test.ts` | Logic | 76 | ID card geometry, QR payload and member edit payload regressions. |
| `src/logic/receipt-chat-client.ts` | Logic | 179 | Browser-safe receipt validation/payloads and chat cursor/message helpers. |
| `src/hooks/useReceiptsManagement.ts` | Logic | 104 | Receipt listing, manual creation, PDF/email actions hook. |
| `src/components/dashboard/ReceiptDialogs.tsx` | UI | 78 | Manual receipt creation dialog. |
| `src/components/dashboard/ReceiptsTable.tsx` | UI | 93 | Paginated receipts table with email and PDF actions. |
| `src/hooks/useLiveChatPolling.ts` | Logic | 185 | Live chat polling, abort controllers, backoff, visibility pause and session lifecycle hook. |
| `src/hooks/useLiveChatMessaging.ts` | Logic | 95 | Optimistic live chat message send and retry hook. |
| `src/components/dashboard/LiveChatViews.tsx` | UI | 144 | Live chat header, animated message feed and composer bar. |
| `tests/receipt-chat-client.test.ts` | Logic | 99 | Manual receipt payloads, delete-all confirmation and chat cursor/optimistic merge regressions. |
| `src/logic/payment-flow.ts` | Logic | 104 | If/else payment state machine and browser Razorpay SDK script loader. |
| `src/logic/payment-payloads.ts` | Logic | 129 | Browser-safe donation/autopay/quick-donation payload normalization and sessionStorage helpers. |
| `src/components/public/DonateFormSections.tsx` | UI | 158 | Donation context banners, amount/purpose selector and donor/80G field sections. |
| `src/components/public/AutopayFormSections.tsx` | UI | 147 | Autopay success view, frequency/amount selector and donor/80G field sections. |
| `tests/payment-ui.test.ts` | Logic | 130 | Payment state machine, payload normalization and quick-donation handoff regressions. |
| `src/logic/signup-event-client.ts` | Logic | 114 | Browser-safe signup CAPTCHA, IST event form and popup prefill helpers. |
| `src/components/auth/RegisterFormSections.tsx` | UI | 128 | Registration success view, profile fields and password/CAPTCHA sections. |
| `src/components/dashboard/EventEditorSections.tsx` | UI | 100 | Event editor details and media/publish form columns. |
| `src/components/public/EventPopupViews.tsx` | UI | 97 | Event popup media pane, details, registration form and success views. |
| `tests/signup-event-client.test.ts` | Logic | 48 | CAPTCHA refresh, IST event hydration, markup stripping and donate link regressions. |
| `src/logic/blog-editor.ts` | Logic | 58 | Browser-safe blog form defaults, categories, link normalization and text stats. |
| `src/components/dashboard/RichTextToolbar.tsx` | UI | 180 | Tiptap formatting, color, link and image-upload toolbar popovers. |
| `src/components/dashboard/BlogEditorSections.tsx` | UI | 99 | Shared blog editor sticky top bar and title/excerpt/content column. |
| `src/components/dashboard/BlogEditorSidebar.tsx` | UI | 129 | Shared blog publish settings, post details, featured image and stats sidebar cards. |
| `tests/blog-editor.test.ts` | Logic | 35 | Blog text stats, edit form mapping and editor link normalization regressions. |
| `src/logic/crowdfunding-form.ts` | Logic | 50 | Browser-safe campaign form defaults, edit mapping and read-all lookup helpers. |
| `src/components/dashboard/CampaignFormSections.tsx` | UI | 151 | Shared campaign top bar, story fields, funding goals and cover image sections. |
| `tests/crowdfunding-form.test.ts` | Logic | 32 | Campaign form defaults, numeric stringification and ID lookup regressions. |
| `src/logic/gallery-team-forms.ts` | Logic | 87 | Browser-safe gallery album/photo upload sequence and team form defaults. |
| `src/components/dashboard/GalleryUploadSections.tsx` | UI | 124 | Gallery album/file upload form card and preview panel. |
| `src/components/dashboard/TeamMemberFormSections.tsx` | UI | 133 | Team member basic info, bio, portrait upload and social/order cards. |
| `tests/gallery-team-forms.test.ts` | Logic | 25 | Gallery upload schema, new album payload and team defaults regressions. |
| `src/logic/cms-settings-client.ts` | Logic | 131 | Browser-safe CMS section keys, subset picking, nav-link transforms and /api/site-settings helpers. |
| `src/components/dashboard/cms/CMSGeneralSections.tsx` | UI | 146 | CMS general organization, signature, contact, social and legal cards. |
| `src/components/dashboard/cms/CMSHomePrimaryTabs.tsx` | UI | 111 | CMS home hero, impact stats and about-brief tab panels. |
| `src/components/dashboard/cms/CMSHomeSecondaryTabs.tsx` | UI | 135 | CMS home causes, donate CTA, testimonials and section-headings tab panels. |
| `tests/cms-settings-client.test.ts` | Logic | 92 | CMS settings subset, POST/PUT /api/site-settings and nav-link transform regressions. |
| `src/hooks/useSiteSettingsEditor.ts` | Logic | 39 | Shared site-settings load, change and POST save hook for CMS editors. |
| `src/components/dashboard/cms/CMSSectionHeaderAndField.tsx` | UI | 44 | Shared CMS editor header bar and text/textarea field components. |
| `src/logic/partner-ui.ts` | Logic | 124 | Browser-safe curated partner validation/ordering and partner application payment helpers. |
| `tests/partner-ui.test.ts` | Logic | 98 | Curated partner editor and partner application/verification flow regressions. |
| `src/components/public/home/quickDonationData.ts` | UI | 66 | Quick donation causes, preset amounts and impact copy helpers. |
| `src/components/public/home/QuickDonationForm.tsx` | UI | 152 | Quick donation donor/80G/amount form view. |
| `src/components/public/home/eventsComplianceData.ts` | UI | 93 | Static upcoming camps and statutory compliance document definitions. |
| `src/components/public/home/HeroHighlights.tsx` | UI | 67 | Homepage hero accreditation badges and trust pillar cards. |
| `src/logic/home-media-team.ts` | Logic | 32 | Browser-safe Seva tab keyboard navigation and team carousel step helpers. |
| `src/hooks/useTeamCarousel.ts` | Logic | 71 | Team preview auto-scroll, reduced-motion and arrow-navigation hook. |
| `src/components/public/home/SevaChronicles.module.css` | UI | 61 | Seva in Action chronicle grid and story card styles. |
| `src/components/public/home/TeamPreview.module.css` | UI | 126 | Team preview toolbar, viewport, portrait and caption styles. |
| `src/components/public/home/sevaChroniclesData.ts` | UI | 151 | Static Seva in Action tab definitions and 12 field chronicle stories. |
| `src/components/public/home/TeamMemberCard.tsx` | UI | 79 | Team preview member portrait, initials fallback and social links card. |
| `tests/home-media-team.test.ts` | Logic | 28 | Seva tab keyboard navigation, carousel step and chronicle data regressions. |
| `tests/public-event-team-reads.test.ts` | Logic | 45 | Public events null-endDate fallback, past limit and team photo sanitization regressions. |
| `src/logic/sitemap.ts` | Logic | 37 | Sitemap builder querying published blog posts and visible gallery albums. |
| `tests/sitemap.test.ts` | Logic | 48 | Sitemap publication, visibility and slug encoding regressions. |

| `src/logic/document-export.ts` | Logic | 95 | Shared PDF/certificate preparation helpers, RGB/font mapping and receipt word/date formatters. |
| `src/logic/pdf-id-card.ts` | Logic | 159 | Browser DOM-to-PDF and direct jsPDF member ID card downloads. |
| `src/logic/pdf-documents.ts` | Logic | 143 | Browser certificate and donation receipt PDF downloads. |
| `src/logic/certificate-download.ts` | Logic | 73 | Browser configured certificate image loader and jsPDF export. |
| `src/schemas/auth-member.ts` | Types | 88 | Auth, registration, member and password Zod schemas and inferred types. |
| `src/schemas/donations.ts` | Types | 87 | Shared 80G PAN refinement and donation/manual/autopay Zod schemas. |
| `src/schemas/content.ts` | Types | 128 | Contact, event, certificate, team, blog, announcement, download, album and loading Zod schemas. |
| `src/types/core.ts` | Types | 107 | Core domain enums, user, member, donation, certificate and ID card types. |
| `src/types/content.ts` | Types | 164 | Content, CMS, dashboard stats and API/paginated response types. |
| `src/logic/utils-formatters.ts` | Logic | 169 | Date, currency, words, slug, ID/receipt/certificate generators and text/phone formatters. |
| `src/emails/emailStyles.ts` | UI | 14 | Shared inline style constants for src React email templates. |
| `src/types/admin-export.ts` | Types | 62 | Shared admin list export dataset, column, filter and customization option contracts. |
| `src/logic/admin-export-datasets.ts` | Logic | 199 | Admin export dataset registry, column definitions and role-gating helpers. |
| `src/logic/admin-export-referrals.ts` | Logic | 146 | Referral leaderboard, payment ledger and member registration export queries. |
| `src/logic/admin-export-entities.ts` | Logic | 127 | Certificates, ID cards, messages, partner applications and event participants export queries. |
| `src/logic/admin-export-queries.ts` | Logic | 186 | Donations, receipts, members export queries and unified exportAdminDataset orchestrator. |
| `src/app/api/admin/export/[dataset]/route.ts` | API | 43 | Thin authenticated admin list export transport delegating to exportAdminDataset. |
| `src/logic/export-formatters.ts` | Logic | 58 | IST date/timestamp formatters, cell formatting, filename builder and blob download trigger. |
| `src/logic/export-csv.ts` | Logic | 33 | RFC 4180 CSV generator with UTF-8 BOM and formula-injection protection. |
| `src/logic/export-xlsx.ts` | Logic | 177 | Zero-dependency OOXML .xlsx generator with frozen header, auto-filter and summary sheet. |
| `src/logic/export-pdf.ts` | Logic | 164 | Multi-page jsPDF table report generator with auto-orientation, wrapping and page numbers. |
| `src/components/dashboard/ListExportOptionsSections.tsx` | UI | 133 | Collapsible column-picker and PDF/Excel layout customization sections. |
| `src/components/dashboard/ListExportDialog.tsx` | UI | 189 | Admin list export modal dialog for PDF, Excel and CSV downloads. |
| `src/components/dashboard/ListExportButton.tsx` | UI | 40 | Reusable unobtrusive Export button opening ListExportDialog on click. |
| `tests/admin-export.test.ts` | Logic | 64 | Role gating, CSV escaping, PDF currency formatting and XLSX container tests. |
| `prisma/migrations/20261224000000_custom_id_cards/migration.sql` | DB | 22 | Nullable memberId, IDCardType enum and Sevak/Official snapshot columns on IDCard. |
| `src/schemas/id-cards.ts` | Types | 98 | Zod validation, SSRF-safe photo check and shared 5-type custom ID card contracts. |
| `src/logic/custom-card-layout.ts` | Logic | 164 | Shared 1024x1536 layout geometry, numbering, labels, expiry defaults and filename sanitizer for 5 card types. |
| `src/logic/custom-card-pdf.ts` | Logic | 195 | Server-only jsPDF buffer builder (2-page or front-only) with centered square QR and SSRF-safe photo loading. |
| `src/logic/custom-id-cards.ts` | Logic | 169 | Dynamic ID sequence allocation, creation, PDF auth, email send and dashboard lookup. |
| `src/logic/photo-compress.ts` | Logic | 44 | Browser center-crop and JPEG compression helper for mobile ID card photo uploads. |
| `src/app/api/id-cards/custom/route.ts` | API | 28 | Thin admin-only POST handler for generating Sevak/Official ID cards with origin QR URL. |
| `src/app/api/id-cards/members/route.ts` | API | 23 | Thin admin-only GET handler searching approved registered members for Official cards. |
| `src/components/dashboard/RegisteredMemberPicker.tsx` | UI | 99 | Mobile-friendly searchable approved-member picker for Official ID cards. |
| `src/app/api/id-cards/assigned/route.ts` | API | 16 | Thin authenticated GET handler returning assigned Sevak/Official ID cards. |
| `src/app/api/id-cards/[id]/pdf/route.ts` | API | 34 | Thin owner/admin PDF download handler for Sevak/Official ID cards. |
| `src/app/api/id-cards/[id]/send/route.ts` | API | 31 | Thin admin-only email send handler attaching 2-page Sevak/Official PDF. |
| `src/components/dashboard/CustomIDCardPreview.tsx` | UI | 156 | Responsive percentage-mapped Front/Back Sevak/Official card preview with mobile toggle. |
| `src/components/dashboard/CustomIDCardForm.tsx` | UI | 156 | Mobile-first concise manual details form with photo upload for Sevak/Official cards. |
| `src/hooks/useCustomIDCard.ts` | Logic | 137 | Client state hook for Sevak/Official generation, PDF download and email dispatch. |
| `src/components/dashboard/AdminIDCardActions.tsx` | UI | 96 | Compact Download PDF and Send Email dialog row actions for admin ID cards table. |
| `src/components/member/AssignedCustomIDCards.tsx` | UI | 76 | Member dashboard view for admin-assigned Sevak/Official cards with PDF download. |
| `tests/custom-id-cards.test.ts` | Logic | 205 | Security, schema, numbering, PDF page counts and PII-safe verification tests for all 5 card types. |
| `prisma/migrations/20261225000000_add_more_id_card_types/migration.sql` | DB | 3 | Add MEMBER_CARD, VOLUNTEER and STAFF values to IDCardType enum. |
| `prisma/migrations/20261229000000_finance_ledger/migration.sql` | DB | 32 | Create LedgerEntryType enum, LedgerEntry table and indexes. |
| `src/types/ledger.ts` | Types | 125 | Ledger categories, filter, summary, chart, row and projection contracts. |
| `src/schemas/ledger.ts` | Types | 38 | Zod validation schema for manual income and expense ledger entries. |
| `src/logic/ledger-utils.ts` | Logic | 107 | Staff check, IST period bounds, filter parsing and row matcher helpers. |
| `src/logic/ledger-aggregation.ts` | Logic | 166 | Pure donation/manual row mapping, KPI, monthly, breakdown and yearly aggregations. |
| `src/logic/ledger.ts` | Logic | 153 | Ledger dashboard queries and locked-donation-safe manual CRUD operations. |
| `src/logic/admin-export-ledger.ts` | Logic | 64 | Finance ledger export query reusing ledger aggregation logic. |
| `src/app/api/admin/ledger/route.ts` | API | 43 | Thin staff GET/POST ledger route delegating to ledger logic. |
| `src/app/api/admin/ledger/[id]/route.ts` | API | 50 | Thin staff PUT/DELETE manual ledger entry route blocking locked donations. |
| `src/hooks/useLedger.ts` | Logic | 157 | Client ledger hook managing URL-synced filters, CRUD requests and INR formatters. |
| `src/components/dashboard/ledger/LedgerHeroAndFilters.tsx` | UI | 128 | NGO Finance hero banner and year/period/type/category/search filter bar. |
| `src/components/dashboard/ledger/LedgerSummaryCards.tsx` | UI | 59 | Four KPI summary cards for income, expenses, balance and donations received. |
| `src/components/dashboard/ledger/LedgerChartsRow.tsx` | UI | 190 | Monthly dual-bar chart, expense category breakdown and 5-year overview cards. |
| `src/components/dashboard/ledger/LedgerEntryForm.tsx` | UI | 193 | Add/edit manual entry form and finance checklist with real export buttons. |
| `src/components/dashboard/ledger/LedgerTable.tsx` | UI | 183 | Ledger table with locked donation rows and edit/delete actions for manual entries. |
| `src/components/dashboard/ledger/LedgerClient.tsx` | UI | 62 | Thin client orchestrator connecting useLedger with ledger UI sections. |
| `src/app/(dashboard)/admin/ledger/page.tsx` | UI | 16 | Dynamic server page loading initial income & expenditure ledger data. |
| `tests/ledger.test.ts` | Logic | 142 | Ledger IST bounds, schema, aggregation, locked-donation and export regression tests. |
