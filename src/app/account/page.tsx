import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCustomer, StoreApiError } from "@/lib/store/api";
import { SESSION_COOKIE } from "@/lib/store/cookies";
import { LogoutButton } from "@/components/store/auth-form";
import { buttonVariants } from "@/components/ui/button";
import { Retry } from "@/components/store/retry";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) redirect("/login");

  let customer;
  try {
    customer = await getCustomer(token);
  } catch (error) {
    if (error instanceof StoreApiError && error.status === 401) redirect("/login");
    return <div className="auth-page"><section className="auth-card"><h1>Account</h1><p>Account details could not be loaded.</p><Retry /></section></div>;
  }

  return (
    <div className="auth-page">
      <section className="auth-card">
        <h1>My Account</h1>
        <p>Welcome, {customer.firstName} {customer.lastName}.</p>
        <dl className="account-details"><dt>Email</dt><dd>{customer.email}</dd></dl>
        <div className="account-actions"><Link href="/shop" className={buttonVariants({ className: "store-button" })}>Browse Shop</Link><LogoutButton /></div>
      </section>
    </div>
  );
}
