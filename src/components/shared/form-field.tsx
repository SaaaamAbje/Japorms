export function Field({ label, error, className, children }: { label: string; error?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={`text-sm ${className ?? ""}`}>
      <label className="block">
        <span className="mb-1 block font-medium">{label}</span>
        {children}
      </label>
      {error && <span role="alert" className="mt-1 block text-destructive">{error}</span>}
    </div>
  );
}

export const fileInputClass =
  "block w-full text-sm file:mr-3 file:h-11 file:cursor-pointer file:rounded-md file:border file:border-input file:bg-card file:px-3 file:text-foreground";
