import type { DB } from "../index";
import { regions, schools } from "../schema";

const PROVINCES = [
  { code: "PK-PB", en: "Punjab", ur: "پنجاب", districts: [["PK-PB-LHE", "Lahore", "لاہور"], ["PK-PB-MUX", "Multan", "ملتان"]] },
  { code: "PK-SD", en: "Sindh", ur: "سندھ", districts: [["PK-SD-KHI", "Karachi", "کراچی"], ["PK-SD-SKZ", "Sukkur", "سکھر"]] },
  { code: "PK-KP", en: "Khyber Pakhtunkhwa", ur: "خیبر پختونخوا", districts: [["PK-KP-PEW", "Peshawar", "پشاور"]] },
  { code: "PK-BA", en: "Balochistan", ur: "بلوچستان", districts: [["PK-BA-UET", "Quetta", "کوئٹہ"]] },
] as const;

export function seedPlaces(db: DB) {
  const country = db.insert(regions).values({ kind: "country", code: "PK", name: { en: "Pakistan", ur: "پاکستان" } }).returning().get();
  const districtId: Record<string, number> = {};
  for (const p of PROVINCES) {
    const province = db
      .insert(regions)
      .values({ kind: "province", code: p.code, parentId: country.id, name: { en: p.en, ur: p.ur } })
      .returning()
      .get();
    for (const [code, en, ur] of p.districts)
      districtId[code] = db.insert(regions).values({ kind: "district", code, parentId: province.id, name: { en, ur } }).returning().get().id;
  }

  const school = (name: string, registrationNo: string, district: string, status: "approved" | "pending") =>
    db.insert(schools).values({ name, registrationNo, regionId: districtId[district]!, status }).returning().get().id;

  return {
    sunrise: school("Demo Sunrise Public School", "DEMO-LHE-001", "PK-PB-LHE", "approved"),
    seaview: school("Demo Sea View Government School", "DEMO-KHI-014", "PK-SD-KHI", "approved"),
    hilltop: school("Demo Hilltop Community School", "DEMO-UET-007", "PK-BA-UET", "pending"),
  };
}
export type Places = ReturnType<typeof seedPlaces>;
