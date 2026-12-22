"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form-controls";
import { Label, Panel } from "@/components/ui/primitives";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function ForgotPasswordPage() {
  const configured = isSupabaseConfigured();
  const [email, setEmail] = React.useState("");
  const [sent, setSent] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const client = getSupabaseBrowserClient();
    if (!client) {
      setError("Supabase is not configured yet.");
      return;
    }

    setBusy(true);
    try {
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const { error: resetError } = await client.auth.resetPasswordForEmail(
        email.trim(),
        { redirectTo: `${origin}/auth/callback?next=/settings` },
      );
      if (resetError) {
        setError(resetError.message);
        return;
      }
      setSent(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-serif text-3xl font-medium text-ink">
          Reset password
        </h1>
        <p className="text-sm text-ink-muted">
          Enter your account email and we will send a password reset link.
        </p>
      </div>

      {sent ? (
        <Panel className="p-6 space-y-3">
          <div className="flex items-center gap-2 text-olive">
            <CheckCircle2 className="h-5 w-5" />
            <span className="font-medium">Reset link sent</span>
          </div>
          <p className="text-sm text-ink-muted">
            Check <strong className="text-ink">{email}</strong> for instructions.
          </p>
        </Panel>
      ) : (
        <Panel className="p-6">
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="reset-email">Email</Label>
              <Input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>

            {error ? (
              <p className="rounded-sm border border-[#e4c4be] bg-[#faeeec] px-3 py-2 text-xs text-rust">
                {error}
              </p>
            ) : null}

            <Button type="submit" className="w-full" disabled={busy || !configured}>
              {busy ? "Sending..." : "Send reset link"}
            </Button>
          </form>
        </Panel>
      )}

      <p className="text-center text-xs text-ink-muted">
        <Link href="/login" className="font-medium text-navy hover:underline">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
