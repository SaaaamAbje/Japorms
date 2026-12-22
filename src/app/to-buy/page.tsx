import type { Metadata } from "next";
import { WishlistView } from "@/components/wishlist/wishlist-view";

export const metadata: Metadata = { title: "To Buy" };

export default function ToBuyPage() {
  return <WishlistView />;
}
