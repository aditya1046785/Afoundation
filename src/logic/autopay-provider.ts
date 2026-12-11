import razorpay from "@/lib/razorpay";
import type {
    AutopayCreationInput, ProviderCustomer, ProviderCustomerList, ProviderMethod, ProviderPlan, ProviderSubscription,
} from "@/types/autopay";

function callProvider<T>(method: unknown, context: unknown, input: unknown): Promise<T> {
    return new Promise((resolve, reject) => {
        (method as ProviderMethod).call(context, input, providerCallback<T>(resolve, reject));
    });
}

export function createAutopayCustomer(input: { email: string; contact?: string; name: string }) {
    return callProvider<ProviderCustomer>(razorpay.customers.create, razorpay.customers, input);
}

export function listAutopayCustomers() {
    return callProvider<ProviderCustomerList>(razorpay.customers.all, razorpay.customers, { count: 100 });
}

export function createAutopayPlan(input: AutopayCreationInput) {
    let period = "yearly";
    let label = "Yearly";
    if (input.frequency === "WEEKLY") {
        period = "weekly";
        label = "Weekly";
    } else if (input.frequency === "MONTHLY") {
        period = "monthly";
        label = "Monthly";
    }
    let description = "Donation to Nirashray Foundation";
    if (input.purpose) description += ` - ${input.purpose}`;
    return callProvider<ProviderPlan>(razorpay.plans.create, razorpay.plans, {
        period, interval: 1,
        item: { amount: input.amount * 100, currency: "INR", name: `${label} Donation`, description },
    });
}

export function createProviderSubscription(input: AutopayCreationInput, planId: string, customerId: string) {
    return callProvider<ProviderSubscription>(razorpay.subscriptions.create, razorpay.subscriptions, {
        plan_id: planId, customer_id: customerId, quantity: 1, total_count: 1200,
        start_at: Math.floor(Date.now() / 1000) + 3600,
        notes: {
            donorName: input.donorName, donorEmail: input.donorEmail,
            purpose: input.purpose || "General Donation", frequency: input.frequency,
        },
    });
}

export function getAutopayProviderError(error: unknown) {
    if (typeof error === "object" && error !== null) {
        const detail = error as { error?: { description?: string; message?: string }; message?: string };
        return detail.error?.description || detail.error?.message || detail.message || "Failed to create subscription";
    }
    return "Failed to create subscription";
}

function providerCallback<T>(resolve: (value: T) => void, reject: (error: unknown) => void) {
    return (error: unknown, result: unknown) => {
        if (error) reject(error);
        else resolve(result as T);
    };
}
