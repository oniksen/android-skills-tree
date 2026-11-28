import { Skeleton } from "./Skeleton";

function HeroSkeleton() {
  return (
    <div className="card-surface rounded-2xl p-5 sm:p-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-20 w-20 rounded-2xl" />
        <div className="space-y-2">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-3.5 w-56" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
    </div>
  );
}

function SettingsSkeleton() {
  return (
    <div className="card-surface rounded-lg p-5">
      <Skeleton className="h-5 w-28" />
      <Skeleton className="mt-4 h-9 w-full rounded-md" />
      <Skeleton className="mt-4 h-3 w-24" />
      <div className="mt-6 border-t border-white/[0.06] pt-4">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="mt-3 h-10 w-full rounded-md" />
      </div>
      <Skeleton className="mt-5 h-10 w-full rounded-md" />
    </div>
  );
}

export default function ProfileSkeleton() {
  return (
    <div className="w-full space-y-4" aria-busy>
      <HeroSkeleton />
      <SettingsSkeleton />
      <div className="card-surface flex items-center justify-between gap-4 rounded-lg p-4">
        <Skeleton className="h-3 w-44" />
        <Skeleton className="h-9 w-32 rounded-md" />
      </div>
    </div>
  );
}
