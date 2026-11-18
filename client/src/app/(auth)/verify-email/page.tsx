import type { Metadata } from "next";
import { Suspense } from "react";
import AuthFormFallback from "@/components/auth/AuthFormFallback";
import AuthScreen from "@/components/auth/AuthScreen";
import VerifyEmail from "@/components/auth/VerifyEmail";

export const metadata: Metadata = {
  title: "Verify email",
  description: "Confirm your BluePrint email address.",
  robots: { index: false, follow: false },
};

export default function VerifyEmailPage() {
  return (
    <AuthScreen>
      <Suspense fallback={<AuthFormFallback />}>
        <VerifyEmail />
      </Suspense>
    </AuthScreen>
  );
}
