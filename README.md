# EduEase

One verified passport for every student in Punjab, from class 1 to a first job.
A prototype for HackX 2026, built with Next.js (App Router), TypeScript, Tailwind CSS and Framer Motion.

All people, schools, foundations, awards and amounts are invented.

## Run it

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. For judging, use the faster production build:

```bash
npm run build
npm start
```

Other checks: `npm test` and `npm run typecheck`.

## Three-minute demo

1. **Passport.** Wait two seconds: the District Merit Stipend pops up with the reasons Hamza matches. Close it.
2. **Verified CV.** Choose *Preview the CV*, then *Test it: change a mark to 98%*. The signature fails at once.
3. **Pathways.** Pick a career and tap the steps. Then open *Quizzes*, finish Physics with 3 or more right, and choose *Done*.
   The new points unlock the Young Scientist Award, which pops up by itself. Apply in one tap and watch the three agents.
4. **Companion.** Send "I am in 9th grade, lost my father, and need school fee support".
   The reason is sealed under a tag, a field ticket opens, and the request goes to a person.
5. **Support, Government.** Request a field visit, then approve. The Passport tab shows a red dot.
6. **Support, Foundations.** Fund one student in *Classes 9 and 10*. Then edit an old ledger entry to see the chain break.
7. **Passport.** The request now reads *Funded for a term*.

The round button at the top right switches to Ayesha, who is 18 and matches university grants and a job. It also resets the demo.

## What is real and what is simulated

| Part | In this prototype |
| --- | --- |
| Record signatures | Real Ed25519 signing and checking, with a public demo key |
| Funding ledger | Real SHA-256 hash chain, kept in this browser only |
| Eligibility | Real rules in `src/lib/eligibility.ts`, the same answer every time |
| AI companion | Fixed language rules for English and Roman Urdu. No language model and no network call |
| Government, foundation and NADRA links | Simulated. There is no login, payment or outside service |
| Data | Held in the browser tab and cleared when it closes |

## Where things are

```
src/app/                  page, layout and global styles
src/components/ui/        glass cards, liquid buttons, tabs, sheets, rings
src/components/shell/     top bar, floating dock, page transitions
src/components/passport/  passport card, merit points, ledger, Verified CV
src/components/pathways/  career tree and quizzes
src/components/agent/     companion, match popup, live trace
src/components/portal/    private request, government desk, foundation gateway
src/data/                 mockData.ts, careers.ts, quizzes.ts
src/lib/                  agent, eligibility, signatures, state
tests/                    logic tests
```
