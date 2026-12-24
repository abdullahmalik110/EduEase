import { requireRole } from "@/server/session";

export default async function TeacherHome() {
  const actor = await requireRole("teacher");
  return <h1>{actor.name}</h1>;
}
