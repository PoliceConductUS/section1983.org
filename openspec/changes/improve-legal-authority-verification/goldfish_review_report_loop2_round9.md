# Goldfish review report: loop 2, round 9

Document: `design.md`, with `implementation-notes.md`. Reviewers: design critic, structural, implementation readiness, codebase details, zoom-out, comprehension, style.

**Result: not clean.** No Blocker.

| Reviewer         | Major |
| ---------------- | ----- |
| Structural       | 0     |
| Style            | 0     |
| Zoom-out         | 0     |
| Readiness        | 0     |
| Codebase details | 0     |
| Comprehension    | 1     |
| Design critic    | 1     |

## Resolutions

- **State tag not in the log (comprehension; also design critic and readiness as Minor).** The log line gains `state=<tag or none>` on the headline decision's line. The Decision 8 log bullet lists it.
- **A later ruling shared by two pages (design critic).**
  - A later ruling that is the subject of no page is an entry on exactly one page: the page holding the ruling it most directly follows. Other pages record it in `laterTreatment` with `case` and a new optional `decision` id.
  - The content test evaluates the named ruling.
  - A `SEPARATE_RULINGS` pair exempts only the two pages' headline decisions, so a shared non-headline entry is still reported.
  - A test was added.

## Minors applied

- **Step 2 order:** the privacy check and the hooks now come before the parent merge. Earlier commits are checked by eye.
- **`published` on Texas courts of appeals:** it is read for `unless-marked` courts, whose values are `false` or `none`. The prompt outline has a three-case rule, and a test was added.
- **Treating citations:** an entry without `case` names the treating citation in its `note`.
- **Decisions with no readings:** their log form is `models=none`, `unread`, and `resolved=no-source` or `resolved=unreadable`. A docket-based whole-decision `supersedes` entry is set by the reviewer alone.
- **Owner stop:** the batch commit message says "Held for owner: <slug>", and step 5 checks those cases.
- **Sync procedure:** "changed" is defined by `git diff --name-only <merge-base> origin/<parent> -- cases/`.
- **Outcome and posture lists:** `OUTCOMES` and `POSTURES` are owned by `case-decisions.ts` and imported by the schema.
- **Hub copy:**
  - The Decision(s) block's position on the page is fixed.
  - The survived-dismissal hub gets new copy.
  - The full dismissed-hub description and the Supreme Court sentence are given word for word.
  - The state hub's Supreme Court sentence is limited to federal law.
  - The statute page's "See" sentence and the `plural()` count stay.
- **Report output:**
  - suggestions are sorted;
  - zero counts are not printed;
  - an empty finding field shows `-`;
  - errors go to stderr;
  - stdout still gets the report with `--out`;
  - why `--out` is kept is now stated.
- **Commits and files:**
  - `.prettierignore` goes in the report commit;
  - the `requirements.md` target sentence is quoted;
  - the fixture directories and extra folders are listed;
  - the `docket-other-court` record is specified.
- **Structure:**
  - **Supersession** and **Superseded marker and strike-through** labels added;
  - the non-chaining rule moved to the supersession rules;
  - the `case-decisions.test.mjs` row lists every content check;
  - the heading is "File Changes";
  - list punctuation fixed.
- **Privacy guard:** the row's rejection reason was rewritten, and the separate-change option was added.
- **Wording:**
  - "Final" now names the only owner stop;
  - "usually marks";
  - the state-law paragraph is written as steps;
  - "higher accuracy" removed;
  - duplicate `binding` sentence removed;
  - link-check estimate replaced by a measured time.
- **Nits:**
  - `id` naming convention;
  - state tag defined as a `STATE_LABELS` key;
  - `circuit` omitted for state courts;
  - the Prettier invocation is named;
  - the build-independence check is owned by the CI build;
  - the hook mode is set with `chmod +x`;
  - "later ruling" is judged by the docket type;
  - trailing space removed.

## Declined

- **Move more code-level detail to the notes (zoom-out):** the remaining detail is short and tied to the behavior it describes.
- **Drop `--out` (zoom-out):** kept; the reason is now in Decision 7.
- **Quiet flag for the hooks' skipped warning (zoom-out):** the warning in hooks is the reminder to copy `.env`.
- **Split the output paragraph (style):** partly addressed by the new output conventions.
- **iCloud Drive prefix (design critic nit):** the library is not in iCloud Drive, and the home-folder check covers that path.
