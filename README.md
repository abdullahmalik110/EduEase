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

Four separate sign-ins open four separate dashboards. There are no passwords in the demo.

| Sign-in | Account | What they see |
| --- | --- | --- |
| Student | Hamza Tariq, class 9 | Passport, career tree, quizzes, school, companion, private support |
| Student | Ayesha Siddiqui, 18, second year | The same, with university grants and a job match |
| School | Naveed Akhtar, Township | School overview, marks, register, homework, notices, complaints, reviews, quiz checks |
| School | Rabia Aslam, Samanabad | The same, for the other school |
| Government | Nadia Rehman, district officer | Every school, student, request, complaint and payment |
| Foundation | Omar Siddique, Roshan Kal | Its own giving, groups of students to fund, the public ledger |
| Foundation | Hira Malik, Taleem Dost | The same, for the other foundation |

The round button at the top right logs out, switches account or resets the demo.
The reducer checks the account too, so a donor can't approve a request and an officer can't fund a group.

The government account can open any student's record, but not silently. The officer picks a reason, the opening is logged,
and the student sees it on their passport. A private hardship reason and the name on an anonymous complaint stay hidden.

## Five-minute demo

1. **Student.** Sign in as Hamza. The District Merit Stipend pops up with the reasons he matches. Close it.
2. **Verified CV.** Choose *Preview the CV*, then *Test it: change a mark to 98%*. The signature fails at once.
3. **Pathways.** In *Medicine*, tap a step to light up its routes. Then tap *Pre-Medical to Computer Science* under *Can I change field?*
   Quizzes with camera supervision are in the second tab.
4. **Companion.** Send "I am in 9th grade, lost my father, and need school fee support".
   The reason is sealed under a tag and the request goes to a person.
5. **Government.** Switch to Nadia. Open *Requests*, ask for a field visit, then approve. Look at *Schools*, *Complaints* and *Funding*.
6. **Foundation.** Switch to Omar. Fund one student in *Classes 9 and 10*, then edit an old ledger entry to see the chain break.
7. **School.** Switch to Naveed to publish a mark, answer a complaint and read reviews.
8. **Student.** Back to Hamza: the request reads *Funded for a term*, and the new mark is in *School*.

## Career tree

`src/data/careers.ts` holds 42 stops and the routes between them, from classes 9 and 10 to a job. Students can explore by career,
or see everything still open from where they are. Each route says what it needs, and most name their source.
Rules were compared with those sources on 24 December 2026. "Press report" marks a rule read in the news, not on the official site.
Routes with no source are the usual practice and say so. Rules change every year, so check them before real students rely on this.

## Supervised quizzes

A counted quiz needs the camera, the microphone and full screen. Chrome or Edge on a computer works best.
The camera only works on `localhost` or an `https` address.

| Watched | How |
| --- | --- |
| Another person, a phone, or an empty chair | Two small vision models, run on the student's own device |
| Looking away | Head and eye direction, compared with how the student sat at the start |
| Talking | Loudness in the speech range, compared with the quiet room |
| Changing tab, leaving full screen, copying, printing | Browser events |
| A second screen or a known virtual camera | Browser details, where the browser gives them |

Questions are drawn from a pool, options are shuffled, each question has 45 seconds, and only two tries count.
Three warnings stop the quiz. A teacher then accepts the score or gives a retake. Pictures and sound are never saved or sent.
The camera library also tries to report usage statistics to Google; a rule in `next.config.ts` blocks every outside connection. Keep that rule when you host the app.
A student can also practise without a camera, for no points.

**What it cannot do.** No browser can promise zero cheating. It does not check that the face is the right student,
and it misses a phone or helper hidden out of view, and anything on another device the camera cannot see.
A real exam needs a locked exam browser or a person in the room. Answers are also inside the page code in this prototype;
a real service must keep them on a server.

## What is real and what is simulated

| Part | In this prototype |
| --- | --- |
| Record signatures | Real Ed25519 signing and checking, with a public demo key |
| Funding ledger | Real SHA-256 hash chain, kept in this browser only |
| Eligibility | Real rules in `src/lib/eligibility.ts`, the same answer every time |
| AI companion | Fixed language rules for English and Roman Urdu. No language model and no network call |
| Quiz supervision | Real camera and microphone checks on the device. Nothing leaves it |
| Accounts | Simulated. Anyone can choose any demo account |
| Government, foundation and NADRA links | Simulated. There is no payment or outside service |
| Data | Held in the browser tab and cleared when it closes |

## Where things are

```
src/app/                  page, layout and global styles
src/components/ui/        glass cards, liquid buttons, tabs, sheets, rings
src/components/shell/     top bar, floating dock, page transitions
src/components/passport/  passport card, merit points, ledger, Verified CV
src/components/pathways/  career tree, quizzes and the supervised quiz room
src/components/auth/      four sign-ins and the account list
src/components/school/    marks, courses, reviews, complaints
src/components/staff/     school overview, class tools, complaints, reviews, quiz checks
src/components/agent/     companion, match popup, live trace
src/components/support/   private request for help
src/components/government/ district dashboard, requests, schools, complaints, funding
src/components/foundation/ giving, groups, public ledger
src/data/                 mockData.ts, schools.ts, careers.ts, quizzes.ts
src/lib/                  agent, eligibility, career routes, signatures, camera checks, state
public/vision/            vision models, served by the app itself
tests/                    logic tests
```
