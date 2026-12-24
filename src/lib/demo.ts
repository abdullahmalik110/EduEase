/** Invented people for the demo. The password is public on purpose. */
export const DEMO_PASSWORD = "demo1234";

export const DEMO_ACCOUNTS = [
  { key: "student", role: "student", email: "student@demo.eduease.pk", name: "Ayesha Khan" },
  { key: "student2", role: "student", email: "student2@demo.eduease.pk", name: "Bilal Ahmed" },
  { key: "teacher", role: "teacher", email: "teacher@demo.eduease.pk", name: "Sana Malik" },
  { key: "admin", role: "admin", email: "admin@demo.eduease.pk", name: "Imran Qureshi" },
] as const;

export const demoLoginsOn = () => process.env.DEMO_LOGINS !== "off";
export const demoAccount = (key: string) => {
  const account = DEMO_ACCOUNTS.find((a) => a.key === key);
  return account && { ...account, password: DEMO_PASSWORD };
};
