import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen grid-cols-1 bg-canvas lg:grid-cols-2">
      <div className="hidden flex-col justify-between border-r border-line bg-olive p-12 text-white lg:flex">
        <Link href="/" className="font-serif text-2xl font-semibold tracking-tight">
          Porma
        </Link>

        <div className="max-w-md space-y-4">
          <p className="font-serif text-4xl font-semibold leading-tight tracking-tight">
            Own intentionally. Buy with clarity.
          </p>
          <p className="text-sm leading-relaxed text-white/80">
            Your personal wardrobe catalog, visual shopping wishlist, and
            wardrobe comparison tools — privately synced to your account.
          </p>
        </div>

        <p className="text-xs tracking-wide text-white/65">
          Zero sample data. Every record belongs strictly to you.
        </p>
      </div>

      <div className="flex flex-col items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          <Link
            href="/"
            className="inline-block font-serif text-2xl font-semibold tracking-tight text-ink lg:hidden"
          >
            Porma
          </Link>
          {children}
        </div>
      </div>
    </div>
  );
}
