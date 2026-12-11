"use client";

import { useReducer, useEffect, useRef, useCallback } from "react";
import { toast } from "sonner";
import {
  loadRazorpayScript,
  paymentReducer,
  type PaymentAction,
  type PaymentState,
  type UsePaymentFlowConfig,
} from "@/logic/payment-flow";

export { loadRazorpayScript, paymentReducer };
export type { PaymentAction, PaymentState, UsePaymentFlowConfig };

export function usePaymentFlow<TFormData, TContext = unknown>(
  config: UsePaymentFlowConfig<TFormData, TContext>,
) {
  const [state, dispatch] = useReducer(paymentReducer, { status: "idle" });
  const stateRef = useRef(state);
  stateRef.current = state;

  const configRef = useRef(config);
  configRef.current = config;

  useEffect(() => {
    if (state.status !== "verifying") return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "Payment is currently being verified. Leaving now may delay receipt or subscription confirmation.";
      return event.returnValue;
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [state.status]);

  const startPayment = useCallback(async (formData: TFormData) => {
    if (stateRef.current.status !== "idle" && stateRef.current.status !== "error") {
      console.warn("[usePaymentFlow] Payment already in progress:", stateRef.current.status);
      return;
    }
    dispatch({ type: "START" });

    try {
      const scriptLoaded = await loadRazorpayScript();
      const win = window as unknown as {
        Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
      };
      if (!scriptLoaded || !win.Razorpay) {
        throw new Error("Unable to load Razorpay payment gateway. Please check your connection.");
      }

      const { orderId, razorpayOptions, context } = await configRef.current.createOrder(formData);
      dispatch({ type: "ORDER_CREATED", orderId });

      const rzp = new win.Razorpay({
        ...razorpayOptions,
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id?: string;
          razorpay_signature?: string;
        }) => {
          console.log("[usePaymentFlow] Payment authorized, verifying...", response);
          dispatch({ type: "PAYMENT_AUTHORIZED", orderId });
          try {
            const verifyResult = await configRef.current.verifyPayment(response, context);
            dispatch({
              type: "VERIFIED",
              paymentId: verifyResult.paymentId,
              receiptNumber: verifyResult.receiptNumber,
            });
            configRef.current.onSuccess?.(verifyResult);
          } catch (verifyErr) {
            const message = verifyErr instanceof Error ? verifyErr.message : "Payment verification failed.";
            console.error("[usePaymentFlow] Verification error:", verifyErr);
            dispatch({ type: "FAILED", message, retryable: false });
            toast.error(message);
            configRef.current.onError?.(verifyErr instanceof Error ? verifyErr : new Error(message));
          }
        },
        modal: {
          ...((razorpayOptions.modal as Record<string, unknown>) || {}),
          ondismiss: () => {
            console.log("[usePaymentFlow] Razorpay modal dismissed");
            if (stateRef.current.status === "modal_open") dispatch({ type: "MODAL_DISMISSED" });
          },
        },
      });
      rzp.open();
    } catch (err) {
      console.error("[usePaymentFlow] Order creation error:", err);
      const message = err instanceof Error ? err.message : "Something went wrong.";
      dispatch({ type: "FAILED", message, retryable: true });
      toast.error(message);
      configRef.current.onError?.(err instanceof Error ? err : new Error(message));
    }
  }, []);

  const reset = useCallback(() => dispatch({ type: "RESET" }), []);
  const isSubmitting = state.status !== "idle" && state.status !== "error";

  return { state, dispatch, startPayment, reset, isSubmitting };
}
