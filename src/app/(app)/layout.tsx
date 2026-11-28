import Header from "@/shared/ui/Header";
import { AchievementUnlockWatcher } from "@/features/achievements";
import { getDevelopmentVersion } from "@/lib/version.server";
import { getLatestReleaseVersion } from "@/lib/version";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const isPreview = process.env.VERCEL_ENV === "preview";
  const isLocal = !process.env.VERCEL_ENV;
  const version = isLocal
    ? getDevelopmentVersion()
    : await getLatestReleaseVersion({ prerelease: isPreview });
  const branch = process.env.VERCEL_GIT_COMMIT_REF ?? null;
  return (
    <Header
      branch={branch}
      version={version}
      watcher={<AchievementUnlockWatcher />}
    >
      {children}
    </Header>
  );
}
