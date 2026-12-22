import Link from "next/link";
import { SearchX } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <EmptyState icon={SearchX} title="Page not found" description="There is nothing at this address.">
      <Button asChild><Link href="/">Back to overview</Link></Button>
    </EmptyState>
  );
}
