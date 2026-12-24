import type { DB } from "../index";
import { seedPeople } from "./people";
import { seedPlaces } from "./places";
import { seedQuizzes } from "./quizzes";
import { seedResults, seedSubjects } from "./results";

/** Fills an empty database with invented demo data. */
export function seed(db: DB) {
  db.transaction((tx) => {
    const t = tx as unknown as DB;
    const places = seedPlaces(t);
    const people = seedPeople(t, places);
    const subjects = seedSubjects(t);
    seedResults(t, people, subjects);
    seedQuizzes(t, subjects);
  });
}
