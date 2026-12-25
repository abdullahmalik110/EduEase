import type { Portal } from "./types";

const PATHS: Record<Portal, string> = { student: "student", guardian: "guardian", government: "government", foundation: "ngo", school: "school", employer: "jobs" };

/** The downloadable demo is one file with no server, so each app opens with ?app= instead of its own address. */
const ONE_FILE = process.env.NEXT_PUBLIC_ONE_FILE === "1";

const DEMO = "#demo=";

export const startHref = ONE_FILE ? "?app=start" : "/";
/** With a username, the sign-in form opens already filled. */
export const appHref = (portal: Portal, username?: string) => `${ONE_FILE ? "?app=" : "/"}${PATHS[portal]}${username ? DEMO + username : ""}`;
export const demoFromAddress = () => (window.location.hash.startsWith(DEMO) ? window.location.hash.slice(DEMO.length) : undefined);
