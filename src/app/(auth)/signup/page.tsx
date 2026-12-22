"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form-controls";
import { Label, Panel } from "@/components/ui/primitives";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function SignupPage() {
  const configured = isSupabaseConfigured();
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [submitted, setSubmitted] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    const client = getSupabaseBrowserClient();
    if (!client) {
      setError("Supabase environment variables are not configured yet.");
      return;
    }

    setBusy(true);
    try {
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const { error: authError } = await client.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim() || null },
          emailRedirectTo: `${origin}/auth/callback`,
        },
      });
      if (authError) {
        setError(authError.message);
        return;
      }
      setSubmitted(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-serif text-3xl font-medium text-ink">
          Create account
        </h1>
        <p className="text-sm text-ink-muted">
          New accounts begin completely empty with 0 wardrobe items and 0 wishlist entries.
        </p>
      </div>

      {submitted ? (
        <Panel className="p-6 space-y-3">
          <div className="flex items-center gap-2 text-olive">
            <CheckCircle2 className="h-5 w-5" />
            <h2 className="font-medium">Check your email</h2>
          </div>
          <p className="text-sm leading-relaxed text-ink-muted">
            We sent a verification link to <strong className="text-ink">{email}</strong>.
            Open it to confirm your account and begin registering your wardrobe.
          </p>
          <Link href="/login" className="inline-block text-xs font-medium text-navy hover:underline">
            Return to sign in
          </Link>
        </Panel>
      ) : (
        <Panel className="p-6">
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="signup-name">Full Name</Label>
              <Input
                id="signup-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Optional"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="signup-email">Email</Label>
              <Input
                id="signup-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="signup-password">Password</Label>
              <Input
                id="signup-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
              />
            </div>

            {error ? (
              <p className="rounded-sm border border-[#e4c4be] bg-[#faeeec] px-3 py-2 text-xs text-rust">
                {error}
              </p>
            ) : null}

            <Button
              type="submit"
              className="w-full"
              disabled={busy || !configured}
            >
              {busy ? "Creating account..." : "Create account"}
            </Button>
          </form>
        </Panel>
      )}

      <p className="text-center text-xs text-ink-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-navy hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
