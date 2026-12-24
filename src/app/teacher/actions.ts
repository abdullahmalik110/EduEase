"use server";

import { getDb } from "@/db";
import { num, str } from "@/lib/form";
import { uploadCertificate, uploadResult } from "@/server/results";
import { finish, requireRole, withOutcome } from "@/server/session";

const studentPath = (form: FormData) => `/teacher/students/${num(form, "studentId") ?? 0}`;

export async function uploadResultAction(form: FormData) {
  const actor = await requireRole("teacher");
  const path = studentPath(form);
  await finish(
    () =>
      uploadResult(getDb(), actor, {
        studentId: num(form, "studentId") ?? 0,
        subjectId: num(form, "subjectId"),
        classLevel: num(form, "classLevel"),
        year: num(form, "year"),
        term: num(form, "term"),
        marks: num(form, "marks"),
        total: num(form, "total"),
      }),
    path,
    withOutcome(path, { ok: "resultSent" }),
  );
}

export async function uploadCertificateAction(form: FormData) {
  const actor = await requireRole("teacher");
  const path = studentPath(form);
  await finish(
    () =>
      uploadCertificate(getDb(), actor, {
        studentId: num(form, "studentId") ?? 0,
        title: str(form, "title"),
        issuer: str(form, "issuer"),
        issuedOn: str(form, "issuedOn"),
      }),
    path,
    withOutcome(path, { ok: "certificateSent" }),
  );
}
