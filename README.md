# EduEase

One verified profile for every student in Punjab, from class 1 to a first job.
A prototype for HackX 2026, built with Next.js (App Router), TypeScript, Tailwind CSS and Framer Motion.

All people, schools, foundations, employers, awards and amounts are invented.

## Run it

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

For judging, use the faster production build:

```bash
npm run build
npm start
```

Other checks: `npm test` and `npm run typecheck`.

### Turn on the language model (optional)

The companion reads messages with Google Gemini when the server has a key, and with its fixed rules alone when it doesn't.

Get a key in Google AI Studio, then put `GEMINI_API_KEY=...` in `.env.local` (it is never committed), or in the host's
environment variables on Vercel. `GEMINI_MODEL` picks another Gemini model; the default is `gemini-3.5-flash-lite`, with `gemini-3.1-flash-lite` as a backup when it is slow. `GET /api/understand?check=1` times one tiny answer.
`GET /api/understand` says whether a key is set, without showing it.

EduEase is one app with six roles: student, parent, school, government, NGO and employer. Each role has its own address, sign-in, colour and screens, and none shows another's.
Start at http://localhost:3000. It links to every demo login. Tap a person, then *Sign in*.

The username is the name in small letters with a dot, such as `nadia.rehman`. The password is `EduEase-2026` for everyone.

In a school, the principal (`rashid.mahmood`, `saima.noreen`) verifies certificates and quizzes, signs moves and answers
complaints, and can pass a complaint to the teacher it is about. The teacher keeps the register, marks, homework and
lectures, and answers passed complaints under *Issues*. Parents (`sadia.tariq`, `imran.siddiqui`) sign in at `/guardian` and see
their own child's attendance, marks, alerts, a monthly test trend, homework, notices and messages, and can download a
weekly report in English and Urdu. They can write to the class teacher or ask for a call, and ask for leave with a
report attached: the teacher checks the report, calls to confirm, and only then can approve it.
Each school also has a principal (`rashid.mahmood` for Township, `saima.noreen` for Samanabad), who sees every section and assigns teachers to subjects.
A login opens only its own role.

| Role | Address | Accounts | What they do |
| --- | --- | --- | --- |
| Student | http://localhost:3000/student | Hamza Tariq, class 9. Ayesha Siddiqui, 18, second year | Profile with signed school history, career tree, quizzes, jobs, school, rewards, AI companion, private support, settings |
| Government | http://localhost:3000/government | Nadia Rehman, district officer. Imran Qureshi, case officer | Insights (where students leave school, schools side by side, students to watch, funding gap, report download), solve reported problems, open student records, decide requests and rewards, set the points table and prices, verify employers and jobs, see every school and payment |
| NGO | http://localhost:3000/ngo | Omar Siddique, Roshan Kal. Hira Malik, Taleem Dost | Impact (plan a budget across groups, ledger check, board report), their own giving, groups of students to fund, the public ledger |
| School | http://localhost:3000/school | Naveed Akhtar, Township. Rabia Aslam, Samanabad | Needs help (early warning from marks and register, weak subjects, class report), verify certificates and quizzes, marks, register, units, homework, notices, awards, handing over rewards, complaints, reviews |
| Employers | http://localhost:3000/jobs | Kashif Raza, Punjab Public Libraries. Maryam Iqbal, Chenab Softworks | Post jobs, read checked CVs, shortlist, interview, hire |

Open the roles in separate tabs of one browser. A decision in one tab shows in the others at once.
Every role has *Settings* in its menu (the bottom bar on a phone, the side bar on a computer). It holds the language, the account details, *Log out*, *Switch account* and *Reset the demo data*.
The reducer checks the account too, so a donor can't approve a request, an officer can't fund a group, and nobody but the student can spend their points or write in their name.

The government account can open any student's record, but not silently. The officer picks a reason, the opening is logged,
and the student sees it on their profile. A private hardship reason and the name on an anonymous complaint stay hidden.

## Five-minute demo

1. **Student.** Sign in as Hamza. The District Merit Stipend and the Young Scientist Award pop up with the reasons he matches. Close them.
   His profile shows *What you are strong in*: Science and Maths is Standout because of his tests and the science fair.
2. **Verified CV.** Choose *Preview the CV*, then *Test it: change a mark to 98%*. The signature fails at once.
3. **Pathways.** In *Medicine*, tap a step to light up its routes. Then tap *Pre-Medical to Computer Science* under *Can I change field?*
   Quizzes with camera supervision are in the second tab.
4. **Ask AI.** Send "I am in 9th grade, lost my father, and need school fee support".
   The reason is sealed under a tag and the request goes to a person. With the language model on, try the same in Urdu script:
   "میں نویں جماعت میں ہوں، میرے والد فوت ہو گئے، فیس کی مدد چاہیے". The fixed rules can't read it; the model can, and the trace says which did what.
5. **Government.** In a new tab, open `/government` as Nadia. In *Requests*, ask for a field visit, then approve.
6. **NGO.** Open `/ngo` as Omar. Fund one student in *Classes 9 and 10*, then edit an old ledger entry to see the chain break.
7. **Rewards.** In the student app, switch to Ayesha. In *Rewards*, ask for the school bag. Approve it in the government tab
   under *Rewards*. Ayesha gets a collection code, and Rabia hands the bag over in `/school`, under *Class*, *Rewards*.
8. **Jobs.** Ayesha applies for *Junior App Tester* in *Pathways*, *Jobs*. Open `/jobs` as Maryam of Chenab Softworks to shortlist her.
   (Maryam sees only her own company's applicants, so the library job goes to Kashif instead.)

## Strengths, not points, open opportunities

Scholarships and jobs never ask for points. They ask for a strength, read from signed records only (`src/lib/strengths.ts`):
Science and Maths, Languages and speaking, Digital skills, Helping and leading, and Steady effort. Class tests, results,
supervised quizzes, certificates and attendance each count, and every level shows the records behind it.

- **No score for the child.** There is no IQ, no single number and no ranking against other students. Each area says
  Growing, Strong or Standout, or that no record shows it yet.
- **Who sees it.** The student sees every area. An employer sees only areas that are Strong or above, so a weak area never
  follows a student into an application. A teacher can correct a wrong record, and a person still decides every award.
- **Matching.** The Young Scientist Award asks for Standout in Science and Maths; the library job asks for Helping and leading;
  the app tester job asks for Science and Maths. A missing strength shows as a near miss with what would add it.

## Points and rewards

Points are for rewards only. One point is worth one rupee, so points are kept scarce. These are proposed values. The government role can change every one.

| What | Points |
| --- | --- |
| A day at school, on time | 1 |
| A unit: every class attended, and finished | 1 and 2 |
| A full month with no absence | 10 |
| A test of 20 marks or more: 70s, 80s, 90 or more | 5, 15, 30 |
| Supervised quiz: each right answer, and four or more right | 2, and 5 extra |
| Certificate or competition prize | 50 |
| First, second in the school | 250, 200 |
| Yearly result in classes with no board exam: 80s, 90 or more | 500, 1,500 |
| Board result, classes 9 to 12: 70s, 80s, 90 to 94, 95 or more | 2,500, 10,000, 30,000, 40,000 |

| Reward | Points, and price in rupees |
| --- | --- |
| Pens pack, stationery set, books voucher, school bag | 200, 500, 1,000, 2,000 |
| One month's school fee (75% average), board exam fee | 2,500, 3,000 |
| Bicycle, laptop, electric bike (age 18) | 30,000, 120,000, 150,000 |

Four board results in the 80s cover the bicycle, four of 90 or more the laptop, and four of 95 or more the electric bike.
From 2,000 points up an officer decides. The points are held meanwhile and come back if the answer is no.
Every entry has a fixed id, so the same day, test, unit or result is never paid twice. Prices are estimates.
**Cost:** 1,000 students with 90 to 94 in one board exam earn points worth PKR 3 crore. Set the bands with a real budget.

## Jobs

An officer verifies each employer and approves each job before students see it. Refusing an employer closes all its jobs. Applicants must be 18.
An employer sees a name, class, average, Strong areas and the signed records, never points, an ID number, income or support request.

## Complaints

- **Urgency.** `src/lib/complaints.ts` reads what the student wrote and sets Emergency (4 hours to answer), High (24), Medium (72) or Low (120).
  It looks for danger, injury, a missing basic need, money being asked for, a close date, how many are affected and for how long.
  These are fixed rules on English and Roman Urdu, not a language model, and the reason is always shown. The school or officer can change the level.
- **Same issue.** Open complaints at one school about the same thing, room or person are shown as one issue. Three different students move it up one level,
  to High at most, and shorten the deadline. One student who writes many times counts once. One answer goes to all of them.
- **Photos and videos.** Up to 4 files, 30 MB for a video. Photos are made smaller, lose their hidden location, and have every face the
  on-device face model finds blurred before they are saved. Each photo says how many faces were blurred. Videos are kept as they are.
  The face model can miss a face that is tiny, turned away or covered, so staff should still look before sharing a photo.
  Files stay in this browser (IndexedDB), so another device can't see them. A real service needs private storage and a check of each file.
- A complaint about safety or staff never reaches the school, and its student isn't told whether others reported the same.

Matching can miss an issue described in very different words, so every complaint is still listed on its own.

## Student settings

*Settings* is the last item in the student's bottom menu. The student can change only what is
theirs, each in one place only: English or Urdu, guardian recovery (if they lose their phone, their guardian can help
get the profile back; off means a visit to a facilitation centre; the Profile shows whether it is on and links here),
whether employers see their strong areas, whether new matches pop up, and their own phone number for alerts,
which is kept masked. Name, B-Form, date of birth, school and signed records are shown but can't be changed there,
because they are signed. *Download my data* saves everything EduEase keeps about the student, including who opened
their record and why.

## School history

The student's Profile has *Where you have studied*: one line for every class, with the school, district, session and
result, newest first. Each line is signed by the school that wrote it, so a changed result fails the check. A move
between schools has two signed lines, one from the school that let the student go and one from the school that took
them in. A year with no school shows only *No record for this year*, never as a fault, and any reason for it is seen
by the student alone. Hamza moved from a primary school in Kasur to Township after class 5. Ayesha has one year with
no record and moved to college after matric.

Employers see only the latest class and school on an application. The whole history is for the student, their
guardian and their school. The government sees no one's history, only *Where students leave school* in *Insights*:
how many of every 1,000 who start class 1 are still at school in each class. Those numbers are invented for the demo;
in a pilot they come from the signed year and transfer lines, so a student who leaves one school and joins none is
counted as having left.

Moves can also be signed live. In the school's *Needs help*, *Moves between schools* signs a leaving certificate for a
student, which adds a signed line to their history. If the new school is the other demo school, its staff see the student
under *joining from another school* and sign them in. Until then the government's *Insights* lists the student, with a
masked name, under *Left a school, not joined another yet*: the first sign that a child may have dropped out. The other
schools in the list are invented and can't sign anyone in, and in the demo the class lists stay as they are.

## Notes and texts to guardians

- **A teacher's note, drafted by AI.** In the school's *Needs help* list, *Write a note to the guardian* opens a draft in
  Urdu or English. *Draft it with AI* asks Gemini for a warmer one through `/api/draft-note`; the model gets only the
  concerns (such as "absent today" or "finding one subject hard") and a subject name, never the child's name, a mark or
  a number. The teacher reads it, can change every word, and nothing goes until they press *Approve and send*. Without
  a model key the fixed draft stays and works the same way.
- **Automatic alerts.** When an officer approves, declines or asks for a visit, when a request is funded, when a reward
  is decided, and when an employer moves an application, a short text goes to the guardian, or to the student's own
  number if they gave one in Settings. It says what was decided, never why the student asked.
- Both are simulated: they are recorded in the app and never sent. The student sees every text sent about them in
  *Settings*, and the school sees its notes in *Needs help*.

## Speaking and listening

In *Ask AI* the student can press the microphone and speak in Urdu or English, depending on their language in Settings.
What was heard goes into the box first, so they can read and fix it before sending. Under each answer, *Listen* reads it
aloud, in Urdu where the device has an Urdu voice and the answer has an Urdu version, and in English otherwise.
Both use the browser's own speech features and nothing goes to our server, but some browsers turn speech into text with
their maker's online service, and the app says so next to the microphone. Where a browser has neither feature, the
buttons don't show.

## Working without internet

After the first visit, EduEase keeps working with no connection (`public/sw.js`). Pages are always fetched fresh while
online, and the saved copy is used only when the network doesn't answer, so a new version is never hidden. The vision
models are saved after first use, so a supervised quiz also works offline. When the phone is offline, a notice says so
and *Ask AI* answers from its fixed rules at once. A student can also add EduEase to the home screen.

In this prototype all data already lives on the device, so there is nothing to upload later. A pilot with a server would
keep changes made offline in a queue and send them when the connection is back; that part is planned, not built.

## Tools for schools, the district and donors

- **School, Needs help.** An early-warning list from marks and today's register: low average, a weak subject, a drop on
  the last test, absent or late. It suggests a step, such as extra help in Physics, and the teacher decides. Weak spots
  by subject and a class report to download.
- **Government, Insights.** Schools side by side with the one that most needs a visit first, students to watch with
  masked names, everything past its deadline, the funding gap by group and a district report to download with no names.
- **NGO, Impact.** Type a budget and EduEase splits it across groups, the least funded first. Nothing is paid until the
  donor presses *Fund this plan* and confirms. It also checks the public ledger and downloads a report for the board.

Reports are made in the browser and a cell that looks like a formula is saved as plain text.

## Urdu

The language choice is in *Settings*, in every role: *English* or *اردو*. It is kept on this device, so every role opened
on it follows the same choice. Urdu switches the screens to Urdu, right to left: navigation, headings, buttons, cards and
empty states in all five roles, plus the student's quiz room, rewards, support, programme names and the companion's fixed
replies (`src/data/urdu.ts`, `src/data/urduScreens.ts`, `src/data/urduStaff.ts`, and `src/components/shell/UrduText.tsx`,
which swaps any on-screen text that has an Urdu entry and puts the English back when switched off). Names, numbers,
signed records, the career tree, quiz questions and sentences built from live numbers stay as written.

## Checking every screen

`tests/screens.test.tsx` signs in as each demo person and draws every screen of every role, as the server would.
A screen that throws, or shows `NaN` or `undefined%`, fails the tests.

## The language model

`src/app/api/understand/route.ts` asks Gemini to read one message in English, Roman Urdu, Urdu script or a mix, and to say which hardship,
wish, class or danger it states. `src/lib/agent.ts` joins that reading with the fixed rules: either can raise a reason or a safety alarm,
and the model can never remove what the rules found. Everything after that, eligibility and the human review, is unchanged.

- **Before it leaves the browser:** private phrases the rules know, ID and phone numbers, and the student's own name are hidden (`src/lib/reading.ts`).
  The server hides ID and phone numbers again. Phrases the model marks as private are hidden in everything EduEase keeps.
- **What the model can't do:** decide on money, apply for anything, or see records. It only labels the message.
- **Limits:** each address may ask 30 times in 10 minutes, so nobody who finds the route can spend the account's credit.
- **When it fails:** no credentials, a slow answer (20 seconds), a refusal or an answer that misses the schema all fall back to the fixed rules,
  and the trace says so. The one-file demo never calls it.
- **Data:** masked messages go to Google's Gemini API under Google's terms for that API. On the free tier Google may use them to improve its products, so use a paid key for real students.

## Impact measures

The government dashboard shows what a pilot would track, worked out from the records (`src/lib/impact.ts`): average time to a person's decision,
the share decided before the deadline, complaints answered on time, repeat reports joined into one issue, and forms filled from the Verified CV.

## The companion's face

The companion looks towards the mouse, the finger or the focused control, and reacts to what is pressed: happy for a button,
excited for an application, a reward or new points, curious for a menu or a field, and caring in Support and Complaints.
It closes its eyes while a private reason is typed. Set the mood of any element with `data-mood`; see `src/lib/companion.ts`.
Nothing about the mouse is stored. With reduced motion switched on, only the expression changes.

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
| Strengths profile | Real rules in `src/lib/strengths.ts`, read from the signed records and class marks |
| AI companion | Gemini reads each message when the server has credentials, beside fixed rules for English and Roman Urdu that always run |
| Face blurring | Real, on the device, with the same face model as the quizzes |
| Impact measures | Real numbers from the demo records |
| Quiz supervision | Real camera and microphone checks on the device. Nothing leaves it |
| Accounts | Demo usernames and one public password, checked in the browser. They protect nothing. A real service needs a server |
| Government, NGO, employer, school and NADRA links | Simulated. There is no payment, delivery or outside service |
| Separate roles | Real separate pages and code. A real service also needs separate logins checked on a server |
| Data | Shared by the six roles in this browser only. It starts again after 12 hours, or when you reset it |

## Where things are

```
src/app/                  the start page, one page for each role, layout and global styles
src/components/apps/      the six roles and the screens each one has
src/components/ui/        glass cards, liquid buttons, tabs, sheets, rings
src/components/shell/     top bar, side bar, dock, page transitions
src/components/passport/  profile card, points summary, ledger, Verified CV
src/components/pathways/  career tree, quizzes, the supervised quiz room, jobs
src/components/start/     the start page that links the demo logins
src/components/auth/      the sign-in page and its account list
src/components/school/    marks, courses, reviews, complaints
src/components/staff/     school overview, class tools, complaints, reviews, certificate and quiz checks
src/components/agent/     companion, match popup, live trace
src/components/support/   private request for help
src/components/government/ district dashboard, requests, rewards, jobs, schools, complaints, funding
src/components/rewards/   rewards, points table, reward requests
src/components/employer/  employer overview, applicants, job posts
src/components/foundation/ giving, groups, public ledger
src/data/                 mockData.ts, rewards.ts, jobs.ts, schools.ts, careers.ts, quizzes.ts
src/app/api/understand/   the server route that asks the language model to read a message
src/lib/                  agent, model reading, eligibility, strengths, career routes, signatures, camera checks, impact, state
public/vision/            vision models, served by the app itself
tests/                    logic tests
```
