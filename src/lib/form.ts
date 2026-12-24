export const str = (form: FormData, key: string) => {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
};

/** A blank or malformed number is null, never zero. */
export const num = (form: FormData, key: string) => {
  const raw = str(form, key).replaceAll(",", "");
  return raw !== "" && Number.isFinite(Number(raw)) ? Number(raw) : null;
};
