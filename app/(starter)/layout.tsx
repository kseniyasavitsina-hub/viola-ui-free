import { StarterShell } from "@/starter/shell";

export default function StarterLayout({ children }: { children: React.ReactNode }) {
  return <StarterShell>{children}</StarterShell>;
}
