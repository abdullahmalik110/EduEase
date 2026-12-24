import { getTranslations } from "next-intl/server";
import { REASON_MIN, TEXT_MAX } from "@/server/funding";

/** The only place a decision is made. A person must write why, for yes and for no. */
export async function DecideForm({ id, action, canApprove = true }: { id: number; action: (form: FormData) => Promise<void>; canApprove?: boolean }) {
  const t = await getTranslations("decide");
  return (
    <form action={action} className="stack">
      <input type="hidden" name="id" value={id} />
      <label>
        {t("reason")}
        <textarea className="field" name="reason" rows={2} required minLength={REASON_MIN} maxLength={TEXT_MAX} dir="auto" />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <button className="btn btn-danger" name="decision" value="rejected">{t("reject")}</button>
        <button className="btn" name="decision" value="approved" disabled={!canApprove}>{t("approve")}</button>
      </div>
    </form>
  );
}
