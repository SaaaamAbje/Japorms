import type { Category, ColorName } from "@/types";
import { cn } from "@/lib/utils";
import { GarmentArt } from "./garment-art";

interface Props {
  item: { name: string; category: Category; color: ColorName; imageUrl?: string };
  className?: string;
}

export function ProductImage({ item, className }: Props) {
  return (
    <div className={cn("aspect-[4/5] overflow-hidden bg-muted dark:bg-[#d9d5ce]", className)}>
      {item.imageUrl ? (
        // A local data URL, which next/image cannot optimise.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.imageUrl} alt={item.name} className="size-full object-contain" />
      ) : (
        <div className="size-full p-[8%]">
          <GarmentArt category={item.category} color={item.color} label={`Illustration of ${item.name}`} />
        </div>
      )}
    </div>
  );
}
