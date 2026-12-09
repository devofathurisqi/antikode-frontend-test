import Link from "next/link";
import type { Metadata } from "next";
import { AuthForm } from "@/components/store/auth-form";
import { AccountFrame } from "@/components/store/account-frame";

export const metadata: Metadata = { title: "Register" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ checkout?: string }> }) {
  const pendingCheckout = (await searchParams).checkout === "1";
  return (
    <AccountFrame>
      <section className="auth-card" aria-labelledby="register-heading">
        <h1 id="register-heading">New Customers</h1>
        <p>Create an account to save your details for a quicker checkout.</p>
        <AuthForm mode="register" continueCheckout={pendingCheckout} />
        <p className="auth-terms">By signing up, you agree to the <a href="https://union-bakery.com/terms-of-service">Terms of Service</a> and <a href="https://union-bakery.com/privacy-policy">Privacy Policy</a>.</p>
        <p className="auth-terms">Already have an account? <Link href={pendingCheckout ? "/login?checkout=1" : "/login"}>Log in</Link></p>
      </section>
    </AccountFrame>
  );
}
