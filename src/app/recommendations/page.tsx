import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Recommendations" };

export default function RecommendationsPage() {
  return (
    <>
      <PageHeader title="Recommendations" description="Missing essentials, gaps and purchase priorities." />
      <EmptyState icon={Sparkles} title="No recommendations yet" description="Wardrobe analysis is not built yet, so there is nothing to suggest. Registering your clothes now gives it something real to work from later.">
        <Button asChild><Link href="/wardrobe">Go to My Wardrobe</Link></Button>
      </EmptyState>
    </>
  );
}
