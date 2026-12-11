import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { createAutopayCustomer, listAutopayCustomers, getAutopayProviderError } from "@/logic/autopay-provider";
import type { AutopayCustomerInput, ProviderCustomer } from "@/types/autopay";

export async function getOrCreateAutopayCustomer(input: AutopayCustomerInput) {
    const email = input.donorEmail.trim().toLowerCase();
    const phone = input.donorPhone?.trim() || undefined;
    const stored = await findStoredCustomer(email, phone);
    if (stored?.razorpayCustomerId) return stored.razorpayCustomerId;
    try {
        const customer = await createAutopayCustomer({ email, contact: phone, name: input.donorName.trim() });
        return customer.id;
    } catch (error) {
        const message = getAutopayProviderError(error).toLowerCase();
        if (!message.includes("customer already exists")) throw error;
        const recovered = await recoverCustomer(email, phone);
        if (recovered) return recovered;
        throw error;
    }
}

function findStoredCustomer(email: string, phone?: string) {
    const where: Prisma.AutopaySubscriptionWhereInput = {
        donorEmail: { equals: email, mode: "insensitive" }, razorpayCustomerId: { not: null },
    };
    if (phone) where.donorPhone = phone;
    return prisma.autopaySubscription.findFirst({
        where, orderBy: { createdAt: "desc" }, select: { razorpayCustomerId: true },
    });
}

async function recoverCustomer(email: string, phone?: string) {
    const list = await listAutopayCustomers();
    const matched = list.items?.find(customer => matchesCustomer(customer, email, phone));
    if (matched?.id) return matched.id;
    const fallback = await findStoredCustomer(email);
    if (fallback?.razorpayCustomerId) return fallback.razorpayCustomerId;
    return null;
}

function matchesCustomer(customer: ProviderCustomer, email: string, phone?: string) {
    const customerEmail = customer.email?.trim().toLowerCase();
    const customerContact = customer.contact?.trim();
    if (customerEmail === email) return true;
    if (phone) return customerContact === phone;
    return false;
}
