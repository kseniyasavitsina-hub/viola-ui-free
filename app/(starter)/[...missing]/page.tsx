import { notFound } from "next/navigation";
import { FullVersion } from "@/starter/full-version";
import { fullVersionScreen } from "@/starter/full-version-routes";

/**
 * Any URL that isn't a page lands here. Screens that are only in the full Viola UI Code show what they hold and where
 * to get it; anything else is a 404 inside the app (sidebar and all).
 */
export default async function Missing({ params }: { params: Promise<{ missing: string[] }> }) {
  const path = `/${(await params).missing.join("/")}`;
  if (!fullVersionScreen(path)) notFound();
  return <FullVersion path={path} />;
}
