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

Choose a demo account on the sign-in page. There are no passwords.

| Account | Who | What they can do |
| --- | --- | --- |
| Hamza Tariq | Student, class 9 | Everything a student sees |
| Ayesha Siddiqui | Student, 18, second year | University grants and a job match |
| Naveed Akhtar | Class teacher, Township | Marks, register, homework, notices, complaints, quiz checks |
| Rabia Aslam | Class tutor, Samanabad | The same, for the other school |

The round button at the top right logs out, switches account or resets the demo.

## Five-minute demo

1. **Passport.** Sign in as Hamza. The District Merit Stipend pops up with the reasons he matches. Close it.
2. **Verified CV.** Choose *Preview the CV*, then *Test it: change a mark to 98%*. The signature fails at once.
3. **School.** See lessons, homework, attendance, courses and marks. Leave a review, then send a complaint.
4. **Teacher.** Switch to Naveed. Publish a mark and answer the complaint. Switch back to Hamza: the mark is there,
   and only Hamza can close the complaint. *No, send it higher* passes it to the district officer.
5. **Pathways.** Open *Quizzes* and start Physics. Turn on the camera and microphone, then hold up a phone to see a warning.
   Three or more right answers unlock the Young Scientist Award.
6. **Companion.** Send "I am in 9th grade, lost my father, and need school fee support".
   The reason is sealed under a tag and the request goes to a person.
7. **Support.** *Government*: request a field visit, approve it, and answer the raised complaint.
   *Foundations*: fund one student, then edit an old ledger entry to see the chain break.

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
src/components/auth/      sign-in and account list
src/components/school/    marks, courses, reviews, complaints
src/components/staff/     class tools, complaints, reviews, quiz checks
src/components/agent/     companion, match popup, live trace
src/components/portal/    private request, government desk, foundation gateway
src/data/                 mockData.ts, schools.ts, careers.ts, quizzes.ts
src/lib/                  agent, eligibility, signatures, camera checks, state
public/vision/            vision models, served by the app itself
tests/                    logic tests
```
