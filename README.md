# Year 11 study trainer

A static study site for seven secondary-school courses. Read a lesson, practise with worked answers, or take a timed mock. The site has no account, analytics, AI service or server database. It is independent of the school and exam boards.

## Start

Use Node.js 24.

```bash
npm ci
npm run dev
```

Use `npm run build` to build `dist/`. Use `npm run preview` to serve that build at `http://127.0.0.1:4201/`. Preview fails if port 4201 is in use. Use `npm test` to run the tests.

## Study

- Select a subject, level and topic. Read the lesson or start practice. The interface is in English. Spanish passages and target-language answers use Spanish.
- Select one choice or the complete set of correct choices. Some exercises ask for a number or short answer when they test calculation or writing. Practice shows a worked solution after a valid answer, including an incorrect answer. Select **Try this question again** to clear your answer and retry the same question before you continue.
- The question card highlights the prompt. A passage or diagram appears above it only when the question uses one. After you check an answer, the screen moves to the result and shows the question again below it. Feedback uses text and colour: green for correct answers, red for incorrect answers and a neutral colour for unanswered questions.
- Open the site without a page link to continue your saved practice. **All topics** opens the catalogue. A lesson with a saved practice for the selected level shows one **Continue practice** button. Starting a different practice or a timed mock replaces only the unfinished attempt, not completed history.
- On a phone, swipe a wide lesson table sideways to see the other columns. With a keyboard, focus the table area and use the arrow keys.
- In Mathematics, choose 10 or 20 questions before you start. Practice mixes task types and starts with questions you have not answered in a completed session. If few new questions remain, it gives you another try at past mistakes before it repeats correct answers.
- In Spanish 0530, choose 10 or 20 questions in any interactive topic. A group of reading questions keeps the same text until the last question in that group. The solution explains the current answer after each question.
- In First Language English 0500, choose 10 or 20 questions on the expanded reading and writing topics. Each longer reading passage stays with its four questions. Open **Paper 1 Reading practice A** or **B** under **Reading** for an original 120-minute written paper with 80 marks and a separate mark guide. The timed digital mock is separate.
- For Mathematics decimal questions, round to the precision in the prompt. The checker compares numeric values, not the number of trailing zeros. Questions that ask for exact fractions keep those answers exact. Other prompts can ask for significant figures.
- Start a timed mock to practise without feedback. Select **End mock now** at any time, or let the timer expire, to see your results and the solutions. The mock awards one point per item. It does not award marks for method, assess full written work or give an official grade.
- In **Mock exams**, choose a different subject or level to see its mocks without leaving the mock list.
- Open **Exam revision** for January mock priorities and final IGCSE syllabus links by subject. The mock priorities are not a confirmed school topic list.
- Open **Practise with IXL** in the top menu for extra Biology 0610 and Mathematics 4MA1 practice. These links cover selected skills, not the full syllabus. The trainer does not record IXL progress.
- Geography has Physical and Human Geography units. Computer Science has Computer Systems and Algorithms, Programming and Logic papers. Each unit or paper has a timed mock and a separate exam-style paper with a model and mark guide. Do the written work on paper. Geography fieldwork uses labelled simulated measurements for practice.
- In IB Biology, the timed sets cover Paper 1A practice. Separate Paper 1B and Paper 2 sets have written models and criteria. Use the school’s supervision and assessment for practical skills and the formal scientific investigation.
- In Spanish, use the learner's Paper 1 page and ask another person to open the separate partner script. The site does not play audio or count reading as listening. Oral and extended responses use separate model tasks.
- The topic list shows practice status for the selected level. A completed practice earns a check mark at any score. **Progress** shows history for all subjects in this browser. Open **Manage progress** there to reset results and drafts for one or more subjects. Reset removes only the selected subjects' data after confirmation.
- Progress stays in this browser's local storage. A different device, browser or site origin has separate progress. Moving from a local preview to GitHub Pages does not transfer it. Clearing site data removes progress. Use one tab per origin.
- A new attempt saves its selected questions, illustrations, answers, option order and mock deadline. An update uses the new question bank for new attempts. It does not change an attempt already in progress. A legacy attempt resumes only if its original questions and images can be verified. Unverified legacy drafts do not block lessons and appear only in **Progress**.

## Add or check content

Each course has `course.json`, `topics.json`, `questions.json`, `exams.json` and `audit.json` in `content/<course>/`. Put lessons in `lessons/` and original diagrams in `assets/`. Link to an image as `assets/name.svg` with English alternative text. The build checks the references and copies the used assets. Learner storage keeps only the current attempt's questions and illustrations, not the full bank.

Give each question a stable ID, a syllabus objective, a level and worked steps. Variants of one question share a family ID. Each assessed topic needs at least two families per level and two variants per family. Each interactive Mathematics topic needs 100 distinct questions and four families at every eligible level. Give each family a different task, not only different numbers. Mathematics uses both authored questions and bounded build-time cases in `templates.json` and `scripts/math-practice/`. Record the rights for sources in `audit.json`. Do not put reference-only material in the published bank.

Keep school files and student data outside the repository. Do not commit local samples, `.generated/` or `dist/`. The build copies only the compiled bank and the assets that it uses.

The trainer shuffles choices by default when an attempt starts. Set `shuffleOptions` to `false` only if the question needs a fixed order. Retry and reload keep the order saved for that attempt.

To check syllabus coverage, select a subject and level first. Then open `#/coverage/<course>` on the running site. For example, use `#/coverage/mathematics`. The page shows objectives, source references, available lessons and practice, and any gaps. It is not in the study menu.

## Publish

- **GitHub Pages:** Set the repository's default branch to `main`. In **Settings → Pages**, set **Source** to **GitHub Actions**. The workflow tests and builds changes to `main` and pull requests against it. It publishes only `dist/` from `main`. After you enable Pages, run **Deploy study trainer** on `main` from the **Actions** tab to start the first deployment.
- **Vercel:** Import the repository as a Vite project. Use Node.js 24, build command `npm run build` and output directory `dist`. No functions or environment variables are required.

The same build works at the site root or a repository subpath. The routes use URL fragments. Do not add a route rewrite or build a second copy for the subpath.

For a local Cloudflare test, set `__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS` to the exact tunnel hostname before you start `npm run preview`. Do not use a wildcard or add that hostname to the repository.

The original code and content have no declared open-source licence. Third-party materials keep the terms in their credits.
