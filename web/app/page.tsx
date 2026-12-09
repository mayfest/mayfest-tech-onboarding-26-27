import { redirect } from "next/navigation";
// Send an HTTP Location header even when Next builds the course for production.
export const dynamic = "force-dynamic";

export default function Home() {
  redirect("/instructions/getting-started/prereqs");
}
