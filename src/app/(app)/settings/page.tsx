"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, Database, Download, LogOut, Trash2, Upload, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Input,
  NativeSelect,
  Textarea,
} from "@/components/ui/form-controls";
import { Badge, Label, Panel } from "@/components/ui/primitives";
import { ConfirmDialog, PageHeader } from "@/components/common/shared";
import { CURRENCIES } from "@/lib/constants";
import type { MigrationReport } from "@/lib/storage/migration";
import type { CurrencyCode } from "@/lib/types";
import { sanitizeCsvCell } from "@/lib/utils";
import { profileSettingsSchema } from "@/lib/validation";
import { usePorma } from "@/providers/porma-provider";

export default function SettingsPage() {
  const {
    profile,
    mode,
    supabaseConfigured,
    user,
    hasLocalRecordsToMigrate,
    wardrobeItems,
    wishlistItems,
    purchaseHistory,
    updateProfile,
    migrateLocalData,
    importBackupData,
    discardLocalRecordsAfterMigration,
    resetLocalWorkspace,
    signOut,
  } = usePorma();

  const [fullName, setFullName] = React.useState(profile.fullName ?? "");
  const [currency, setCurrency] = React.useState<CurrencyCode>(profile.currency);
  const [monthlyBudget, setMonthlyBudget] = React.useState(
    profile.monthlyBudget > 0 ? String(profile.monthlyBudget) : "0",
  );
  const [stylePreferences, setStylePreferences] = React.useState(
    profile.stylePreferences,
  );
  const [saving, setSaving] = React.useState(false);
  const [saveMessage, setSaveMessage] = React.useState<string | null>(null);
  const [saveError, setSaveError] = React.useState<string | null>(null);

  const [migrating, setMigrating] = React.useState(false);
  const [migrationReport, setMigrationReport] = React.useState<MigrationReport | null>(null);
  const [importing, setImporting] = React.useState(false);
  const [importMessage, setImportMessage] = React.useState<string | null>(null);
  const [importError, setImportError] = React.useState<string | null>(null);
  const importInputRef = React.useRef<HTMLInputElement | null>(null);
  const [confirmClearLocal, setConfirmClearLocal] = React.useState(false);
  const [confirmReset, setConfirmReset] = React.useState(false);

  React.useEffect(() => {
    setFullName(profile.fullName ?? "");
    setCurrency(profile.currency);
    setMonthlyBudget(profile.monthlyBudget > 0 ? String(profile.monthlyBudget) : "0");
    setStylePreferences(profile.stylePreferences);
  }, [profile]);

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaveError(null);
    setSaveMessage(null);

    const parsed = profileSettingsSchema.safeParse({
      fullName,
      currency,
      monthlyBudget: monthlyBudget === "" ? "0" : monthlyBudget,
      stylePreferences,
    });

    if (!parsed.success) {
      setSaveError(parsed.error.issues[0]?.message ?? "Please review settings.");
      return;
    }

    setSaving(true);
    try {
      await updateProfile(parsed.data);
      setSaveMessage("Settings saved.");
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Could not save settings.",
      );
    } finally {
      setSaving(false);
    }
  }

  function handleExportCsv() {
    const headers = [
      "Name",
      "Category",
      "Subcategory",
      "Brand",
      "Primary Color",
      "Secondary Color",
      "Size",
      "Purchase Price",
      "Purchase Date",
      "Condition",
      "Notes",
    ];
    const rows = wardrobeItems.map((i) => [
      i.name,
      i.category,
      i.subcategory,
      i.brand ?? "",
      i.primaryColor,
      i.secondaryColor ?? "",
      i.size ?? "",
      i.purchasePrice ?? "",
      i.purchaseDate ?? "",
      i.condition,
      i.notes ?? "",
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map(sanitizeCsvCell).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "japorms-wardrobe-export.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleExportJson() {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        profile,
        wardrobeItems,
        wishlistItems,
        purchaseHistory,
      },
      null,
      2,
    );
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "japorms-backup.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleImportJson(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setImportMessage(null);
    setImportError(null);
    setImporting(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      const report = await importBackupData(parsed);
      setImportMessage(
        `Restored ${report.wardrobeImported} wardrobe, ${report.wishlistImported} wishlist, and ${report.purchasesImported} purchase records.`,
      );
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : "Could not import backup file.",
      );
    } finally {
      setImporting(false);
    }
  }

  async function handleMigrate() {
    setMigrating(true);
    setMigrationReport(null);
    try {
      const report = await migrateLocalData();
      setMigrationReport(report);
    } finally {
      setMigrating(false);
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Configuration"
        title="Settings"
        description="Manage your currency (PHP default), monthly shopping budget, backend status, and personal data backups."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Profile & Budget Form */}
        <Panel className="p-6 lg:col-span-2">
          <h2 className="font-serif text-2xl font-medium text-ink">
            Profile & Monthly Budget
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Budget values are used across Dashboard, To Buy, Recommendations, and Analytics.
          </p>

          <form onSubmit={(e) => void handleSaveSettings(e)} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="s-name">Display Name</Label>
                <Input
                  id="s-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Optional"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="s-currency">Default Currency</Label>
                <NativeSelect
                  id="s-currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </NativeSelect>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="s-budget">Monthly Shopping Budget ({currency})</Label>
                <Input
                  id="s-budget"
                  type="number"
                  min="0"
                  step="0.01"
                  value={monthlyBudget}
                  onChange={(e) => setMonthlyBudget(e.target.value)}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="s-style">Style Preferences & Notes</Label>
                <Textarea
                  id="s-style"
                  value={stylePreferences}
                  onChange={(e) => setStylePreferences(e.target.value)}
                  placeholder="e.g., Smart-casual, minimalist neutrals, tropical climate, prioritize comfort..."
                />
              </div>
            </div>

            {saveError ? (
              <p className="text-xs text-rust">{saveError}</p>
            ) : null}
            {saveMessage ? (
              <p className="inline-flex items-center gap-1.5 text-xs text-olive">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {saveMessage}
              </p>
            ) : null}

            <div className="pt-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Settings"}
              </Button>
            </div>
          </form>
        </Panel>

        {/* System Status */}
        <div className="space-y-6">
          <Panel className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-navy" strokeWidth={1.7} />
              <h2 className="font-serif text-xl font-medium text-ink">
                Integrations
              </h2>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between border-b border-line pb-2.5">
                <span className="text-ink-muted">Storage Mode</span>
                <Badge tone={mode === "supabase" ? "olive" : "neutral"}>
                  {mode === "supabase" ? "Supabase" : "Local Device"}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Supabase Auth</span>
                <Badge tone={supabaseConfigured ? "olive" : "amber"}>
                  {supabaseConfigured ? "Configured" : "Env Required"}
                </Badge>
              </div>
            </div>

            {user ? (
              <div className="space-y-2 border-t border-line pt-4">
                <p className="truncate text-xs text-ink-muted">
                  Signed in as <strong className="text-ink">{user.email}</strong>
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => void signOut()}
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </Button>
              </div>
            ) : (
              <div className="border-t border-line pt-4">
                <Link href="/login">
                  <Button variant="outline" size="sm" className="w-full">
                    Sign in / Cloud Sync
                  </Button>
                </Link>
              </div>
            )}
          </Panel>

          {/* Local Data Migration */}
          {mode === "supabase" && hasLocalRecordsToMigrate ? (
            <Panel className="border-[#c7d3e2] bg-navy-soft/50 p-5 space-y-3">
              <div className="flex items-center gap-2 text-navy">
                <UploadCloud className="h-4 w-4" />
                <h3 className="text-sm font-medium">Local Records Detected</h3>
              </div>
              <p className="text-xs leading-relaxed text-ink-muted">
                You have existing user-entered items saved locally in this browser. Migrate them safely to your Supabase account. Local data is never deleted automatically.
              </p>
              <Button
                size="sm"
                onClick={() => void handleMigrate()}
                disabled={migrating}
              >
                {migrating ? "Migrating..." : "Migrate Local Data"}
              </Button>
              {migrationReport ? (
                <div className="space-y-2 rounded-sm border border-line bg-surface p-3 text-xs">
                  <p>
                    Migrated: {migrationReport.wardrobeMigrated} wardrobe,{" "}
                    {migrationReport.wishlistMigrated} wishlist,{" "}
                    {migrationReport.purchasesMigrated} purchases.
                  </p>
                  {migrationReport.errors.length > 0 ? (
                    <ul className="list-disc pl-4 text-rust">
                      {migrationReport.errors.map((e, i) => (
                        <li key={i}>{e}</li>
                      ))}
                    </ul>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setConfirmClearLocal(true)}
                    >
                      Confirm & Clear Local Copy
                    </Button>
                  )}
                </div>
              ) : null}
            </Panel>
          ) : null}

          {/* Export, Import & Reset */}
          <Panel className="p-6 space-y-3">
            <h2 className="font-serif text-xl font-medium text-ink">
              Data Export &amp; Restore
            </h2>
            <p className="text-xs text-ink-muted">
              Download or restore your actual records across devices.
            </p>
            <input
              ref={importInputRef}
              type="file"
              accept=".json,application/json"
              onChange={(e) => void handleImportJson(e)}
              className="hidden"
            />
            <div className="flex flex-col gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportCsv}
                disabled={wardrobeItems.length === 0}
              >
                <Download className="h-3.5 w-3.5" />
                Export Wardrobe CSV
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportJson}>
                <Download className="h-3.5 w-3.5" />
                Export Full JSON Backup
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={importing}
                onClick={() => importInputRef.current?.click()}
              >
                <Upload className="h-3.5 w-3.5" />
                {importing ? "Importing..." : "Import JSON Backup"}
              </Button>
              {importError ? (
                <p className="text-xs text-rust">{importError}</p>
              ) : null}
              {importMessage ? (
                <p className="inline-flex items-start gap-1.5 text-xs text-olive">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{importMessage}</span>
                </p>
              ) : null}
              {mode === "local" ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmReset(true)}
                  className="text-rust hover:bg-[#faeeec] hover:text-rust"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear Local Workspace
                </Button>
              ) : null}
            </div>
          </Panel>
        </div>
      </div>

      <ConfirmDialog
        open={confirmClearLocal}
        onOpenChange={setConfirmClearLocal}
        title="Clear local backup?"
        description="Only proceed if you have verified that all migrated records now appear inside your Supabase account."
        confirmLabel="Clear local copy"
        onConfirm={() => discardLocalRecordsAfterMigration()}
      />

      <ConfirmDialog
        open={confirmReset}
        onOpenChange={setConfirmReset}
        title="Reset local workspace?"
        description="This deletes all locally stored wardrobe items, wishlist items, and purchase history in this browser. Export a backup first if needed."
        confirmLabel="Reset to empty"
        onConfirm={() => resetLocalWorkspace()}
      />
    </div>
  );
}
