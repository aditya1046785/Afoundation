import { CompanyRequestQueue } from "@/components/dashboard/CompanyRequestQueue";
export const dynamic = "force-dynamic";
export const metadata = { title: "Incomplete company payments | Admin" };
export default function CompanyPaymentsPage() { return <CompanyRequestQueue payments />; }
