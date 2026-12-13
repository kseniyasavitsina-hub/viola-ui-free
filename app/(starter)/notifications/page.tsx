"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

/**
 * There's no notifications page: notifications live in the side panel (bell on desktop, menu on phones).
 * Old links to /notifications land on the dashboard with the panel open.
 */
export default function NotificationsRoute() {
  const router = useRouter();
  React.useEffect(() => { try { sessionStorage.setItem("viola-open-notifications", "1"); } catch {} router.replace("/dashboard"); }, [router]);
  return null;
}
