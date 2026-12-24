# EduEase

A demo web app that follows a student in Pakistan from early school to a first job. It is mobile-first, in English and Urdu, and uses invented data only.

> **This is a prototype.** Every person, school, result and money scheme is made up. Do not enter real children's data. See [Before real use](#before-real-use).

## Run it

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
npm run build
npm start
```

Open http://localhost:3000. The demo database is created on the first start. For development, `npm run dev` replaces the last two commands.

To try it on a phone, connect the phone to the same Wi-Fi and open `http://<your computer's IP address>:3000`.

To start again with fresh demo data, stop the app, run `npm run db:reset`, and start it again. This deletes everything entered so far.

## Demo accounts

Tap a name on the first page, or log in with the password `demo1234`.

| Role | Email | What to look at |
| --- | --- | --- |
| Student, class 6 (Ayesha) | `student@demo.eduease.pk` | Charts, quizzes, two scholarships she can apply for |
| Student, class 10 (Bilal) | `student2@demo.eduease.pk` | No guardian permission yet; one loan with a missing detail |
| Teacher (Sana) | `teacher@demo.eduease.pk` | Uploading results and certificates |
| Government admin (Imran) | `admin@demo.eduease.pk` | Checks, applications, help requests, audit log |

There is also a teacher who is still waiting to be verified: `new.teacher@demo.eduease.pk`.

### A five-minute tour

1. As **Sana**, open Ayesha and add a result. It shows as waiting and does not change the average.
2. As **Imran**, approve it under Checks, with a reason. Then look at the Log.
3. As **Ayesha**, take the class 6 maths quiz and get some wrong. The app names the topic to practise.
4. As **Ayesha**, open Funding, read why each scheme fits or not, and apply for the merit scholarship.
5. As **Imran**, decide on it. Ayesha then sees the decision and the reason.
6. As **Bilal**, ask for guardian permission and open the link as the guardian.
7. Switch to اردو at the top of any page.

## Features

| Feature | Where |
| --- | --- |
| Results, charts, certificates | `/student`, `/teacher` |
| Quizzes for classes 5 and 6, weak topics and practice tips | `/student/quizzes` |
| Career paths after class 8 and 10 (no login needed) | `/careers` |
| Scholarships and loans, with every rule explained | `/student/funding`, `/admin/applications` |
| Verification of schools, teachers, results and certificates | `/register`, `/admin` |
| Audit log | `/admin/audit` |
| Help assistant and "Contact a person" | `/help`, `/admin/help` |

Job recommendations, exchange programmes and incentive credits are not built yet.

## AI assistant

With no key, the assistant gives fixed replies, marked "Automatic reply". For real AI replies, copy `.env.example` to `.env.local`, set `ANTHROPIC_API_KEY` and restart. You can create a key in the [Claude Console](https://platform.claude.com). Usage is billed to that account.

- It receives the question, the role, the class and the language. It does not receive names or records. Phone numbers, ID numbers, emails and the writer's own name are removed from the question first, but this filter can miss things.
- It has no access to decisions, and eligibility is worked out by fixed rules without AI.
- If the service fails, the student gets a fixed reply instead.
- The default model is `claude-opus-5-6`, which needs 30-day data retention at Anthropic. Set `ASSISTANT_MODEL` to change it. If a model declines a question, the API may retry it on another Claude model.

## How children's data is protected

- **Roles are checked on the server** for every page and action. A student sees only their own record. A verified teacher sees only students at their own school. An unverified teacher sees nobody. An admin sees what is needed for a check or an application.
- **Guardian consent** is needed to apply for money. If a guardian takes it back, the family income is deleted, the application details are hidden from admins, and approval is blocked.
- **People decide.** Only an admin can approve or reject, and must write a reason, which the person affected can see.
- **The audit log** is append-only. The database itself refuses changes and deletions.
- **Shared phones:** logging out removes quiz answers kept on the phone.

## Tests

```bash
npm test                          # rules, permissions, data
npx playwright install chromium   # once
npm run build && npm run test:e2e # full journeys on a phone-sized screen
npm run typecheck
```

## How it is built

Next.js, TypeScript, Tailwind CSS, SQLite with Drizzle, and next-intl.

```
messages/        English and Urdu interface text
drizzle/         Database migrations
src/app/         Pages, and the actions behind their forms
src/components/  Shared interface parts
src/db/          Tables, and the demo data in seed/
src/lib/         Rules and helpers with no database access
src/server/      Everything that reads or changes data, with its permission checks
tests/  e2e/     Tests
```

**Adding a place, class or scheme** means adding data in `src/db/seed/`. Regions form a tree (country, province, district), and eligibility rules are rows.

**Adding a language** means adding `messages/<code>.json`, the language in `src/lib/l10n.ts`, and translations in the seed data. Missing seed translations fall back to English.

**Moving to another country** also needs work in code: rupee amounts, the Pakistan time zone and phone and ID formats are fixed.

## Before real use

- **Urdu:** the text was written by AI. A fluent reader and a teacher should check it, and the quiz questions.
- **Career paths:** checked on 24 December 2026 against the pages listed at the bottom of `/careers`. Some general steps, such as degree lengths, come from common knowledge. A career counsellor should review them all.
- **Guardian link:** the demo shows it on the student's screen. A real service must send it to a verified phone number.
- **Accounts:** there is no password reset, no email check, no second step for admins, and no way to add students in the app. Turn off the one-tap logins with `DEMO_LOGINS=off`, and remove the demo accounts.
- **Admins** see every region. A national service needs admins limited to their own area.
- **Evidence:** the admin sees typed marks, not a scan of the marksheet.
- **Database:** SQLite suits one server. For a pilot, move to PostgreSQL, with encryption at rest and backups. The login limit is kept in memory, so it also needs a shared store.
- **Law:** get legal advice on children's data, consent and lending before collecting anything real.
