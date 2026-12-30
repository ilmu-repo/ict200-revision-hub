# ICT200 Revision Hub

[Open the student hub](https://ilmu-repo.github.io/ict200-revision-hub/)

Version 4.1 brings together chapter notes, flashcards, questions, the three practice studios, assessments and past exam activities. GitHub Pages serves the root of `main`. Preview the site over HTTP so that SQL workers and offline practice are available.

## Study links

- [Lecture notes](https://ilmu-repo.github.io/ict200-revision-hub/#course) list Chapters 4-1 and 4-2 separately. A topic, question or flashcard can be bookmarked.
- [Practice](https://ilmu-repo.github.io/ict200-revision-hub/#practice) includes ERD and EERD, normalization and SQL. The ERD diagram and its worked answer have separate links. A worked step has its own address.
- [Past exams](https://ilmu-repo.github.io/ict200-revision-hub/#exams) lists eight sittings. The On hub tab shows available exercises. The part tabs include questions on UFUTURE. The question total and the marks for the linked activity are separate.
- [Settings](https://ilmu-repo.github.io/ict200-revision-hub/#settings) controls appearance, saved work and offline practice. Saving practice tools includes the cleared ERD figures and the SQL engine. Download PDF and ZIP files separately. Drafts are stored in this browser. Temporary sessions clear their work on reload or exit.

## Maintaining the site

- Use `portal-lecture-notes.js` for topics and examples, `portal-catalog.js` for activity metadata and files, and `paper-index.js` for the sitting lists. Preserve existing IDs when changing titles.
- Keep the readable extracts in `exam-text.js` aligned with the approved scans. Use the same model for the diagram and the checks. Identify adapted cases and unmarked extensions.
- The browser supports the SQL used in these exercises. It uses a local practice engine with selected MySQL functions. Test new questions and expected grids against MySQL before release.
- Keep the database reset script behind the recovery warning. Keep original lecture slides, schedules, official instructions, submissions and grades on UFUTURE. Only include cleared extracts and student materials in this repository.
- Retest legacy links, direct addresses, feedback, saved work and the previous offline pack before publishing. Include new dependencies in `sw.js` and change the cache version. See the [review record](VALIDATION.md).
