/** Every failure a person can cause. Each code has a message in messages/*.json under "errors". */
export const ERROR_CODES = [
  "badLogin",
  "tooManyTries",
  "missingFields",
  "emailTaken",
  "weakPassword",
  "registrationTaken",
  "notAllowed",
  "notFound",
  "linkInvalid",
  "teacherNotVerified",
  "badMarks",
  "badDate",
  "duplicateResult",
  "consentNeeded",
  "notEligible",
  "alreadyApplied",
  "closed",
  "alreadyDecided",
  "reasonNeeded",
  "tooLong",
  "tooManyQuestions",
] as const;
export type ErrorCode = (typeof ERROR_CODES)[number];

export class AppError extends Error {
  constructor(readonly code: ErrorCode) {
    super(code);
  }
}
