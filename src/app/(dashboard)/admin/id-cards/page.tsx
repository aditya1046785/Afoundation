import { Metadata } from "next";
import Link from "next/link";
import { listIDCards } from "@/logic/id-card-issuance";
import { formatDate } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ListExportButton } from "@/components/dashboard/ListExportButton";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "ID Cards | Admin Dashboard" };

export default async function AdminIDCardsPage() {
    const idCards = await listIDCards(null, 50);

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                    <h1 className="font-serif text-2xl font-bold text-slate-900">Member ID Cards</h1>
                    <p className="text-slate-500 text-sm mt-1">View and manage issued ID cards</p>
                </div>
                <div className="flex items-center gap-2">
                    <ListExportButton dataset="id_cards" label="Download List" />
                    <Button asChild className="bg-amber-600 hover:bg-amber-700 text-white">
                        <Link href="/admin/id-cards/offline">Generate Offline ID Card</Link>
                    </Button>
                </div>
            </div>

            <Card className="border-0 shadow-sm">
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-slate-50">
                                    <TableHead className="text-xs font-semibold">Card #</TableHead>
                                    <TableHead className="text-xs font-semibold">Member</TableHead>
                                    <TableHead className="text-xs font-semibold">Valid Until</TableHead>
                                    <TableHead className="text-xs font-semibold">Status</TableHead>
                                    <TableHead className="text-xs font-semibold">Issued</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {idCards.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center text-slate-400 py-10">
                                            <CreditCard className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                                            No ID cards issued yet
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    idCards.map((card) => (
                                        <TableRow key={card.id} className="hover:bg-slate-50">
                                            <TableCell><code className="text-xs bg-slate-100 px-2 py-0.5 rounded">{card.cardNumber}</code></TableCell>
                                            <TableCell>
                                                <p className="text-sm font-medium text-slate-800">{card.member?.user?.name || "N/A"}</p>
                                                <p className="text-xs text-slate-400">{card.member?.user?.email || ""}</p>
                                            </TableCell>
                                            <TableCell className="text-sm text-slate-500">{formatDate(card.expiryDate)}</TableCell>
                                            <TableCell>
                                                <Badge className={`text-xs border ${card.isActive ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-50 text-slate-500 border-slate-200"}`}>
                                                    {card.isActive ? "Active" : "Expired"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-xs text-slate-500">{formatDate(card.createdAt)}</TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
