"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Link2, Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  shouldRefreshCaptchaOnError,
  type RegisterFormInput,
  type RegisterFormOutput,
} from "@/logic/signup-event-client";
import {
  RegisterProfileFields,
  RegisterSecurityFields,
  RegisterSuccessView,
} from "./RegisterFormSections";

export function RegisterForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [success, setSuccess] = useState(false);
  const [welcomeEmailSent, setWelcomeEmailSent] = useState(false);
  const [captchaPrompt, setCaptchaPrompt] = useState("");
  const [captchaLoading, setCaptchaLoading] = useState(true);
  const router = useRouter();
  const searchParams = useSearchParams();
  const referralCode = searchParams.get("ref")?.trim() || "";

  const { register, handleSubmit, setValue, resetField, formState: { errors } } =
    useForm<RegisterFormInput, undefined, RegisterFormOutput>({
      resolver: zodResolver(registerSchema),
    });

  const loadCaptcha = useCallback(async () => {
    try {
      setCaptchaLoading(true);
      const res = await fetch("/api/register/captcha", { cache: "no-store" });
      const result = await res.json();
      if (!result.success) throw new Error("Failed to load CAPTCHA.");
      setCaptchaPrompt(result.data.prompt);
      setValue("captchaToken", result.data.token, { shouldValidate: true });
      resetField("captchaAnswer");
    } catch {
      setCaptchaPrompt("");
      toast.error("Could not load CAPTCHA. Please refresh and try again.");
    } finally {
      setCaptchaLoading(false);
    }
  }, [resetField, setValue]);

  useEffect(() => { setValue("referralCode", referralCode || undefined); }, [referralCode, setValue]);
  useEffect(() => { void loadCaptcha(); }, [loadCaptcha]);

  const onSubmit = async (data: RegisterFormOutput) => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!result.success) {
        toast.error(result.error || "Registration failed. Please try again.");
        if (shouldRefreshCaptchaOnError(res.status)) await loadCaptcha();
        return;
      }
      const emailSent = Boolean(result.emailSent);
      setWelcomeEmailSent(emailSent);
      setSuccess(true);
      if (emailSent) toast.success("Registration successful! Welcome email sent.");
      else toast.warning("Registration successful, but we could not send your welcome email right now.");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return <RegisterSuccessView welcomeEmailSent={welcomeEmailSent} onProceed={() => router.push("/login")} />;
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {referralCode && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3">
          <Link2 className="w-4 h-4 text-emerald-700 mt-0.5" />
          <div>
            <p className="text-xs font-semibold text-emerald-700 uppercase tracking-widest">Referral Applied</p>
            <p className="text-sm text-emerald-900 mt-1">This registration will be linked to member code: <span className="font-bold">{referralCode}</span></p>
          </div>
        </div>
      )}
      <RegisterProfileFields register={register} errors={errors} />
      <RegisterSecurityFields
        register={register}
        errors={errors}
        showPassword={showPassword}
        onTogglePassword={() => setShowPassword((prev) => !prev)}
        captchaPrompt={captchaPrompt}
        captchaLoading={captchaLoading}
        isLoading={isLoading}
        onRefreshCaptcha={() => void loadCaptcha()}
      />
      <div className="pt-2">
        <Button type="submit" disabled={isLoading || captchaLoading || !captchaPrompt} className="w-full h-14 bg-brand-neutral-900 hover:bg-brand-neutral-800 text-white rounded-2xl text-lg font-bold shadow-lg shadow-brand-neutral-900/10 transition-all duration-300 hover:scale-[1.02]">
          {isLoading ? <><Loader2 className="w-5 h-5 mr-3 animate-spin text-brand-accent-500" /> Processing...</> : "Submit Application"}
        </Button>
      </div>
    </form>
  );
}
