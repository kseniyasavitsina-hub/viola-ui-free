import { redirect } from "next/navigation";

/** The starter app opens on the dashboard. The component showcase lives at /components. */
export default function Home() {
  redirect("/dashboard");
}
