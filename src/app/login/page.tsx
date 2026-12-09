import Link from "next/link";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { AuthForm, ResumeCheckout } from "@/components/store/auth-form";
import { buttonVariants } from "@/components/ui/button";
import { SESSION_COOKIE } from "@/lib/store/cookies";
import { AccountFrame } from "@/components/store/account-frame";

export const metadata: Metadata = { title: "Login" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ checkout?: string }> }) {
  const pendingCheckout = (await searchParams).checkout === "1";
  const signedIn = pendingCheckout && (await cookies()).has(SESSION_COOKIE);
  return (
    <AccountFrame>
      <section className="auth-card" aria-labelledby="login-heading">
        <h1 id="login-heading">Returning Customers</h1>
        <p>{pendingCheckout ? "Sign in to continue with the delivery details you selected." : "If you already have an account, please log in to continue."}</p>
        {signedIn ? <ResumeCheckout /> : <AuthForm mode="login" continueCheckout={pendingCheckout} />}
      </section>
      <section className="auth-card" aria-labelledby="register-heading">
        <h2 id="register-heading">New Customers</h2>
        <p>Create an account to save your details for a quicker checkout.</p>
        <Link href={pendingCheckout ? "/register?checkout=1" : "/register"} className={buttonVariants({ className: "store-button w-full" })}>Register</Link>
      </section>
    </AccountFrame>
  );
}
