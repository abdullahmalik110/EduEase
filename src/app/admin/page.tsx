import { requireRole } from "@/server/session";

export default async function AdminHome() {
  const actor = await requireRole("admin");
  return <h1>{actor.name}</h1>;
}
