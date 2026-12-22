import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { WardrobeView } from "@/components/wardrobe/wardrobe-view";

export const metadata: Metadata = { title: "My Wardrobe" };

export default function WardrobePage() {
  return (
    <>
      <PageHeader title="My Wardrobe" description="Browse, search and filter your pieces. Items without a photo show an illustration." />
      <Suspense fallback={<PageSkeleton />}>
        <WardrobeView />
      </Suspense>
    </>
  );
}
