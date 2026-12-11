export type PaymentState =
  | { status: "idle" }
  | { status: "creating" }
  | { status: "modal_open"; orderId: string }
  | { status: "verifying"; orderId: string }
  | { status: "success"; paymentId: string; receiptNumber?: string }
  | { status: "error"; message: string; retryable: boolean };

export type PaymentAction =
  | { type: "START" }
  | { type: "ORDER_CREATED"; orderId: string }
  | { type: "MODAL_DISMISSED" }
  | { type: "PAYMENT_AUTHORIZED"; orderId?: string }
  | { type: "VERIFIED"; paymentId: string; receiptNumber?: string }
  | { type: "FAILED"; message: string; retryable?: boolean }
  | { type: "RESET" };

export interface UsePaymentFlowConfig<TFormData, TContext = unknown> {
  createOrder: (data: TFormData) => Promise<{
    orderId: string;
    razorpayOptions: Record<string, unknown>;
    context?: TContext;
  }>;
  verifyPayment: (
    response: {
      razorpay_payment_id: string;
      razorpay_order_id?: string;
      razorpay_signature?: string;
    },
    context?: TContext,
  ) => Promise<{
    paymentId: string;
    receiptNumber?: string;
    data?: unknown;
  }>;
  onSuccess?: (result: { paymentId: string; receiptNumber?: string; data?: unknown }) => void;
  onError?: (error: Error) => void;
}

/** Pure payment state transitions using explicit if/else branches. */
export function paymentReducer(state: PaymentState, action: PaymentAction): PaymentState {
  if (action.type === "START") {
    if (state.status === "idle" || state.status === "error") return { status: "creating" };
    return state;
  }
  if (action.type === "ORDER_CREATED") {
    if (state.status === "creating") return { status: "modal_open", orderId: action.orderId };
    return state;
  }
  if (action.type === "MODAL_DISMISSED") {
    if (state.status === "modal_open") return { status: "idle" };
    return state;
  }
  if (action.type === "PAYMENT_AUTHORIZED") {
    if (state.status === "modal_open") {
      return { status: "verifying", orderId: action.orderId || state.orderId };
    }
    return state;
  }
  if (action.type === "VERIFIED") {
    if (state.status === "verifying") {
      return { status: "success", paymentId: action.paymentId, receiptNumber: action.receiptNumber };
    }
    return state;
  }
  if (action.type === "FAILED") {
    if (state.status === "creating" || state.status === "modal_open" || state.status === "verifying") {
      return { status: "error", message: action.message, retryable: action.retryable ?? true };
    }
    return state;
  }
  if (action.type === "RESET") return { status: "idle" };
  return state;
}

const RAZORPAY_SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

interface RazorpayScriptElement extends HTMLScriptElement {
  _loaded?: boolean;
}

/** Load Razorpay Checkout SDK script once in browser environments. */
export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") { resolve(false); return; }
    const win = window as unknown as { Razorpay?: unknown };
    if (win.Razorpay) { resolve(true); return; }

    const existing = document.querySelector<RazorpayScriptElement>(`script[src="${RAZORPAY_SCRIPT_SRC}"]`);
    if (existing) {
      if (existing._loaded || win.Razorpay) { resolve(true); return; }
      existing.addEventListener("load", () => resolve(true), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement("script") as RazorpayScriptElement;
    script.src = RAZORPAY_SCRIPT_SRC;
    script.async = true;
    script.onload = () => { script._loaded = true; resolve(true); };
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}
