import { Skeleton } from "./Skeleton";

export default function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy>
      <div className="grid gap-4 xl:grid-cols-12">
        <div className="card-surface rounded-lg p-5 xl:col-span-7">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="mt-2 h-4 w-64" />
          <div className="mt-6 border-t border-white/[0.06] pt-4">
            <Skeleton className="h-3 w-36" />
            <Skeleton className="mt-3 h-5 w-56" />
            <Skeleton className="mt-3 h-2.5 w-full" />
          </div>
        </div>
        <div className="card-surface rounded-lg p-5 xl:col-span-5">
          <Skeleton className="h-3 w-40" />
          <Skeleton className="mt-4 h-8 w-36" />
          <Skeleton className="mt-5 h-3 w-full" />
          <Skeleton className="mt-3 h-2.5 w-full" />
        </div>
      </div>

      <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-12">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="card-surface rounded-lg p-5 xl:col-span-4">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="mt-4 h-8 w-40" />
            <Skeleton className="mt-4 h-2.5 w-full" />
            <div className="mt-5 flex items-center justify-between">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-5 w-16" />
            </div>
          </div>
        ))}
      </div>

      <div className="card-surface rounded-lg p-5">
        <Skeleton className="h-4 w-40" />
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}
