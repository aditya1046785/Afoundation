import { Metadata } from "next";
import Link from "next/link";
import { listIDCards } from "@/logic/id-card-issuance";
import { getCustomCardLabel } from "@/logic/custom-card-layout";
import { formatDate } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ListExportButton } from "@/components/dashboard/ListExportButton";
import { AdminIDCardActions } from "@/components/dashboard/AdminIDCardActions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "ID Cards | Admin Dashboard" };

const TYPE_STYLES: Record<string, string> = {
    SEVAK: "bg-orange-50 text-orange-700 border-orange-200",
    OFFICIAL: "bg-emerald-50 text-emerald-800 border-emerald-200",
    MEMBER_CARD: "bg-blue-50 text-blue-700 border-blue-200",
    VOLUNTEER: "bg-amber-50 text-amber-800 border-amber-200",
    STAFF: "bg-teal-50 text-teal-800 border-teal-200",
    MEMBER: "bg-slate-50 text-slate-600 border-slate-200",
};

export default async function AdminIDCardsPage() {
    const idCards = await listIDCards(null, 50);

    return (
        <div className="space-y-5 max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h1 className="font-serif text-2xl font-bold text-slate-900">ID Cards</h1>
                <div className="flex items-center gap-2">
                    <ListExportButton dataset="id_cards" label="Export" />
                    <Button asChild className="bg-[#023727] hover:bg-[#04523b] text-white min-h-10">
                        <Link href="/admin/id-cards/offline">Generate Card</Link>
                    </Button>
                </div>
            </div>

            <Card className="border-0 shadow-sm">
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-slate-50">
                                    <TableHead className="text-xs font-semibold">ID No</TableHead>
                                    <TableHead className="text-xs font-semibold">Type</TableHead>
                                    <TableHead className="text-xs font-semibold">Name</TableHead>
                                    <TableHead className="text-xs font-semibold">Valid Until</TableHead>
                                    <TableHead className="text-xs font-semibold">Status</TableHead>
                                    <TableHead className="text-xs font-semibold">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {idCards.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center text-slate-400 py-10">
                                            <CreditCard className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                                            No ID cards yet
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    idCards.map((card) => {
                                        const name = card.holderName || card.member?.user?.name || "N/A";
                                        const email = card.holderEmail || card.member?.user?.email || "";
                                        const type = card.cardType || "MEMBER";
                                        return (
                                            <TableRow key={card.id} className="hover:bg-slate-50">
                                                <TableCell><code className="text-xs bg-slate-100 px-2 py-0.5 rounded">{card.cardNumber}</code></TableCell>
                                                <TableCell>
                                                    <Badge className={`text-xs border ${TYPE_STYLES[type] || TYPE_STYLES.MEMBER}`}>
                                                        {getCustomCardLabel(type)}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <p className="text-sm font-medium text-slate-800">{name}</p>
                                                    <p className="text-xs text-slate-400">{email}</p>
                                                </TableCell>
                                                <TableCell className="text-sm text-slate-500">{formatDate(card.expiryDate)}</TableCell>
                                                <TableCell>
                                                    <Badge className={`text-xs border ${card.isActive ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-50 text-slate-500 border-slate-200"}`}>
                                                        {card.isActive ? "Active" : "Expired"}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    {type !== "MEMBER" ? (
                                                        <AdminIDCardActions cardId={card.id} cardNumber={card.cardNumber} holderName={name} defaultEmail={email} />
                                                    ) : (
                                                        <span className="text-xs text-slate-400">{formatDate(card.createdAt)}</span>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
