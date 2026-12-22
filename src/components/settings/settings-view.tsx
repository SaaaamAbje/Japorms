"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { useStore } from "@/components/store-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import type { Settings } from "@/types";

function Group({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 border-b py-8 first:pt-0 md:grid-cols-[16rem_minmax(0,28rem)] md:gap-10">
      <div>
        <h2 className="font-serif text-xl">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

const labelClass = "block text-sm font-medium [&>*:last-child]:mt-1";

function ProfileForm() {
  const { settings, updateSettings } = useStore();
  const [saved, setSaved] = useState(false);
  return (
    <form
      onChange={() => setSaved(false)}
      onSubmit={async (e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const ok = await updateSettings({
          name: String(data.get("name")).trim(),
          email: String(data.get("email")).trim(),
          monthlyBudget: Number(data.get("budget")),
        });
        setSaved(ok);
      }}
    >
      <Group title="Profile" description="How you appear in Porma.">
        <label className={labelClass}>Name<Input name="name" defaultValue={settings.name} maxLength={60} /></label>
        <label className={labelClass}>Email<Input name="email" type="email" defaultValue={settings.email} /></label>
      </Group>
      <Group title="Shopping" description="Used to compare your To Buy total.">
        <div className="text-sm">
          <p className="font-medium">Currency</p>
          <p className="mt-1">Philippine peso (PHP ₱)</p>
          <p className="text-muted-foreground">Other currencies are not supported yet.</p>
        </div>
        <label className={labelClass}>Monthly budget (₱)<Input name="budget" type="number" inputMode="numeric" min="0" step="1" defaultValue={settings.monthlyBudget || ""} /></label>
        <div className="flex items-center gap-3">
          <Button type="submit">Apply changes</Button>
          <span role="status" className="text-sm text-muted-foreground">{saved ? "Saved." : ""}</span>
        </div>
      </Group>
    </form>
  );
}

export function SettingsView() {
  const { settings, updateSettings, reset, resetCount } = useStore();
  return (
    <>
      <PageHeader title="Settings" description="Saved in this browser on this device. Nothing is sent to a server." />
      {/* Remounting after a reset restores the default values. */}
      <ProfileForm key={resetCount} />
      <Group title="Appearance" description="Applies immediately.">
        <label className={labelClass}>Theme
          <NativeSelect value={settings.theme} onChange={(e) => updateSettings({ theme: e.target.value as Settings["theme"] })}>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="system">Match device</option>
          </NativeSelect>
        </label>
        <label className={labelClass}>Wardrobe grid
          <NativeSelect value={settings.density} onChange={(e) => updateSettings({ density: e.target.value as Settings["density"] })}>
            <option value="comfortable">Large images</option>
            <option value="compact">Compact</option>
          </NativeSelect>
        </label>
      </Group>
      <Group title="Account" description="Sign-in and sync come in a later phase.">
        <p className="text-sm">There is no account yet. Your data exists only in this browser, and clearing site data erases it.</p>
        <Button variant="outline" onClick={() => window.confirm("Delete all your clothing, wishlist items and settings? This cannot be undone.") && reset()}><Trash2 />Delete all data</Button>
      </Group>
    </>
  );
}
