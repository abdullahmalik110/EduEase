import type { DB } from "../index";
import { seedPeople } from "./people";
import { seedPlaces } from "./places";

/** Fills an empty database with invented demo data. */
export function seed(db: DB) {
  db.transaction((tx) => {
    const t = tx as unknown as DB;
    const places = seedPlaces(t);
    seedPeople(t, places);
  });
}
