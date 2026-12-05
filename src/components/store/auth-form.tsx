"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { messageFor, storeRequest } from "@/lib/store/client";
import { loginSchema, registerSchema } from "@/lib/store/validation";
import { useCart } from "./cart-provider";
import { FormError } from "./shared";

export function AuthForm({ mode, continueCheckout }: { mode: "login" | "register"; continueCheckout: boolean }) {
  const router = useRouter();
  const { checkout } = useCart();
  const [shown, setShown] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const submitting = useRef(false);
  const register = mode === "register";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const result = (register ? registerSchema : loginSchema).safeParse(fields);
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }
    submitting.current = true;
    setPending(true);
    setError(undefined);
    try {
      await storeRequest(mode, result.data);
      if (continueCheckout) {
        const outcome = await checkout({ resume: true });
        if (outcome === "login") {
          setError("Your session expired. Please sign in again.");
          return;
        }
        router.replace("/shop");
      } else {
        router.replace("/account");
        router.refresh();
      }
    } catch (error) {
      setError(messageFor(error));
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="auth-form" noValidate>
      <fieldset disabled={pending}>
        <div className="field">
          <Label htmlFor="auth-email">Email</Label>
          <Input className="line-field" id="auth-email" name="email" type="email" inputMode="email" autoComplete="email" placeholder="Enter email" required maxLength={254} />
        </div>
        <div className="field">
          <Label htmlFor="auth-password">{register ? "Create Password" : "Password"}</Label>
          <div className="password-field">
            <Input className="line-field" id="auth-password" name="password" type={shown ? "text" : "password"} autoComplete={register ? "new-password" : "current-password"}
              placeholder="Enter password" required maxLength={128} aria-describedby={register ? "password-rules" : undefined} />
            <button type="button" className="password-toggle" aria-label={shown ? "Hide password" : "Show password"} aria-pressed={shown} onClick={() => setShown(!shown)}>
              {shown ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
            </button>
          </div>
          {register && <div id="password-rules" className="password-rules">Password must contain<ul><li>At least 8 characters</li><li>Upper and lower case letters</li><li>A number</li></ul></div>}
        </div>
        {register ? (
          <div className="name-fields">
            <div className="field"><Label htmlFor="auth-first-name">First Name</Label><Input className="line-field" id="auth-first-name" name="first_name" autoComplete="given-name" placeholder="Enter first name" required maxLength={70} /></div>
            <div className="field"><Label htmlFor="auth-last-name">Last Name</Label><Input className="line-field" id="auth-last-name" name="last_name" autoComplete="family-name" placeholder="Enter last name" required maxLength={70} /></div>
          </div>
        ) : (
          <details className="password-help">
            <summary>Forgot Password</summary>
            <p>This test storefront does not have a password reset service. You can register a test account to continue.</p>
          </details>
        )}
        <FormError message={error} />
        <Button className="store-button w-full" type="submit" disabled={pending} aria-busy={pending}>
          {pending ? "Please wait…" : register ? "Register" : "Login"}
        </Button>
      </fieldset>
    </form>
  );
}

export function ResumeCheckout() {
  const router = useRouter();
  const { checkout } = useCart();
  const started = useRef(false);
  const [needsLogin, setNeedsLogin] = useState(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void checkout({ resume: true }).then((outcome) => {
      if (outcome === "login") setNeedsLogin(true);
      else router.replace("/shop");
    });
  }, [checkout, router]);

  return needsLogin ? <AuthForm mode="login" continueCheckout /> : <p role="status">Finishing your checkout…</p>;
}

export function LogoutButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function logout() {
    setBusy(true);
    setError(undefined);
    try {
      await storeRequest("logout", {});
      window.location.replace("/login");
    } catch (error) {
      setError(messageFor(error));
    } finally {
      setBusy(false);
    }
  }

  return <div><FormError message={error} /><Button variant="outline" disabled={busy} onClick={logout}>{busy ? "Signing out…" : "Sign Out"}</Button></div>;
}
