import type { Metadata } from "next";
import { ResetPassword } from "@/components/reset-password";

export const metadata: Metadata = {
  title: "Reset password · ApexFun",
};

export default function AuthCallbackPage() {
  return <ResetPassword />;
}
