export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading">
      <div className="mb-8 h-10 w-56 bg-muted" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => <div key={i} className="aspect-[4/5] bg-muted" />)}
      </div>
    </div>
  );
}
