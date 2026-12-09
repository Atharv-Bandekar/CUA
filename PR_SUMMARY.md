# PR Summary — feat/infrastructure-issue-order

## What changed
- **No separate list is plain text.** With the answer set to `No`, Add Issue writes
  `Agent tries to but` into the Justification field, after the text that is already
  there and behind a single space. There are no issue rows, no offsets and no
  composition to keep in sync: the field is the reviewer's text.
- **Yes is the only shape with rows.** Choosing `Yes` shows the action / failure
  rows and prints them as the bulleted `Infrastructure/tool call issues:` block
  below the justification.
- **The justification is stored as typed.** `InfrastructureIssue.at`,
  `justificationFieldText` and `justificationDraft` are gone; the textarea reads and
  writes `taskCompletion.justification` directly, and the Live Output prints the
  same trimmed text.
- **Add Issue stays on the Yes / No row, flush right**, with its right edge aligned
  to the issue rows and the empty state below it.
- **Every text field is a non-resizable textarea.** Claim text and justification,
  sources, Response Experience points, the main goal, condition, justification and
  the infrastructure issue fields all use `textarea rows={1} resize-none`, so long
  values wrap instead of scrolling sideways and no resize handle is drawn.
- **The factuality output ends with the claim tally.** Claims and their sources come
  first, then `The response contains N claim(s):` with every accuracy counted in
  rising order (zeros included), then `Final Rating:` / `Final Justification:`.
  Sections with no claims still print only the final pair.
- **Objective claims are numbered `Claim n: text`**, one blank line apart, so each
  one reads on its own.

## Why
- Placing generated lines inside the reviewer's text needed offsets, an inverse
  parse and separator bookkeeping on every keystroke. It was more machinery than
  the task needs, and it kept producing ordering surprises when the field was
  edited.
- Writing one fixed template at the end of the field gives the same reading order
  with a single pure function, and the reviewer fills the blanks in place.

## Tests
- `npm test` — 151 passing (13 files)
- `npm run build` — passing (272.91 kB JS / 81.77 kB gzip, 32.45 kB CSS)

New coverage:
- `tests/domain/scrollMemory.test.ts` — `clampScrollOffset` keeps a reachable
  offset, stops at the furthest offset, refuses negatives and non-finite values,
  falls back to the top when the window has no scroll range, and rounds to whole
  pixels.
- `tests/domain/taskCompletion.test.ts` — `appendInfrastructureTemplate` appends
  after existing text and behind one space, trims trailing whitespace, and starts a
  blank field with the template; with `No` the output prints only the justification,
  with `Yes` it still prints the bulleted block.
- `tests/integration/taskCompletion.test.tsx` — Add Issue with `No` writes the
  template after the typed text and repeated presses append again; `Yes` shows the
  action / failure rows and the bulleted output; switching back to `No` hides the
  rows and leaves the justification alone; persistence stores the rows without
  offsets.
- `tests/domain/factualAccuracy.test.ts` — exact output with the tally after the
  claim blocks, tally order with zeros, no tally without claims, and numbered
  objective claims.
- `tests/integration/factuality.test.tsx` — the compiled output starts with
  `Claim 1:`, the tally follows the last source, and the objective list is
  `Claim 1: <text>`.

## Review notes / risks
- Issue rows entered under `Yes` are kept in state when the answer changes to `No`,
  so switching back restores them; they are simply not printed or shown while the
  answer is `No`.
- Saved worksheets from earlier builds may still carry `at` on their issues; the
  reader ignores it.
- The template is inserted as text only, so a reviewer who edits or deletes it is
  free to do so — nothing regenerates it.

## UI restyle (this sprint)

- Every screen now follows the reference design: near-black canvas, filled
  `#1c1c1e` field blocks with the caption inside, hairline borders, iOS blue as
  the only accent, pill actions and circular minus remove controls.
- The claim editor is rebuilt in that language: 24px `Claim n` heading with a
  `Remove claim n` pill, accuracy and classification as dot tracks, sources as
  filled `Source n` rows with the minus control outside the field.
- A shared `DotScale` backs every rating (task completion, response experience,
  factuality), and the output panels use the bold justification line, copy pill
  and bordered mono box.
- The header is a circular X (Clear All) with the section title centred; the
  desktop sidebar and narrow-window tab strip are quiet dark pills.
- The narrow-window tab strip (`tab-strip`) shows a draggable horizontal
  scrollbar so Account Factuality, Response Experience and Final Summary are
  reachable in a window a third of the screen wide, and the selected tab is
  centred in the strip.

## Required fields (this sprint)

- Every empty field in every section is now flagged, for rows that already
  exist and rows the reviewer keeps adding: main goal and its status, each
  condition's text and status, final rating and justification, claim text /
  accuracy / classification / justification and every source, the section
  rating and final justification, the response rating with either its
  justification or its expected and actual points, and each separate
  infrastructure issue's action and failure. A section with no conditions or
  no claims is valid: some tasks have nothing to check there.
- Every copy action (Task Completion, justification, objective claims,
  Response Experience, Final Summary) asks for confirmation — `Copy anyway` or
  `Cancel` — while its section still has empty fields.
- Rules live in `src/domain/validation.ts` (`requiredTaskCompletionFields`,
  `requiredFactualityFields`, `requiredResponseExperienceFields`), covered by
  `tests/domain/validation.test.ts` before the implementation.
- Each section shows a `RequirementsBanner` checklist of what is still empty,
  and the matching input carries a `Required` badge and a warning ring.
- Clear All asks for confirmation (`Clear anyway` / `Cancel`) in a row under the
  header title, so an accidental tap no longer wipes the worksheet.
- `Add Source` now sits under the claim's source rows in both factuality
  windows, so a source can be added without scrolling back to the heading.
- Every claim needs at least one source: a claim with none is flagged in the
  banner and in the copy confirmation until a source row exists and is filled.
- World Fact Correctness claims are numbered after every Account Factuality
  claim and renumber live as either list changes, so the claim headings, the
  justification output, the objective claims list and the required-field
  checklist all carry the same combined numbers. **Replaced in the claim
  sequence sprint — see below.**
- Each rating scale puts every label in the same grid cell as its dot, so the
  label sits centred under its own circle on the line at any card width, in
  every section (claim accuracy, classification and the final ratings).
- Rating tracks read worst to best from left to right: the final ratings in
  Task Completion, both factuality windows and Response Experience, plus the
  claim accuracy track (cannot-assess escape at the far left, `Accurate` on the
  right). Stored values and the copied output are unchanged.
- Selecting `Completely Accurate` as the Account Factuality final rating seeds
  the justification "I have rated the response as completely accurate, as
  claims made by the agent have been verified using its logs, content and
  screenshots in them." World Fact Correctness keeps the field as it is.
- The rating track line no longer cuts across the circles: it is drawn behind
  the dots (which paint above it) and only shows between them.
- **A claim can be split anywhere in the sequence.** Every claim carries its own
  `Add Claim` pill that inserts a fresh claim directly after it (labelled
  `Add claim after claim n` for assistive tech), and the `Add Claim` button under
  the list still appends at the end. The insertion is the pure domain function
  `insertClaimAfter`, so the numbering and both outputs follow the new list
  order: insert after claim 1 and the old claim 2 becomes claim 3.
- **Each window reopens where it was left.** Scrolling Account Factuality
  halfway down, visiting World Fact Correctness and coming back returns to that
  same spot instead of the top, and the same holds for all five sections. The
  offset is remembered per section in `src/adapters/sectionScroll.ts`, clamped by
  the pure `clampScrollOffset` so a window whose content changed reopens as far
  down as it now reaches. Positions live for the session only; a reload starts
  at the top as before.

## Claim sequence (this sprint)

- **One claim list, one numbering.** Account Factuality and World Fact
  Correctness now read from a single `claims` list in `src/state/
  useEvaluationStore.ts`, and each claim stores the section it is filed under.
  A claim's number is its place in that list, so the cross-section
  `accountFactuality.claims.length + 1` offset is gone.
- **A moved claim keeps its number.** Every claim has a `Move to World Fact
  Correctness` / `Move to Account Factuality` pill beside its heading
  (`aria-label` `Move claim n to <section>`). The move changes the section and
  nothing else, so the text, accuracy, classification, justification, sources
  and number all stay. Account keeps its own claims in number order, which can
  skip: with claim 2 moved away, Account reads Claim 1 and Claim 3 while World
  Fact Correctness reads Claim 2.
- **The sequence stays tight 1..N.** Adding a claim takes the next free number,
  `Add Claim` after claim n inserts at that place, and removing a claim closes
  the gap, so later claims move down one. Numbers can therefore shift when a
  claim above them is added or removed.
- **Both windows print one united objective claims list.** Every objective,
  non-blank claim from both sections is listed in worksheet order, each with
  its own worksheet number (`formatObjectiveClaimsList`). The list is the same
  text in Account Factuality and World Fact Correctness, so the reviewer can
  paste it into either evaluation field as one list and still pair each entry
  with its claim heading. A Subjective claim is left out, so the numbers skip.
- **Saved worksheets keep their numbers.** The reader accepts the new claim
  list, and an older payload still stores claims inside each section: those
  load account first, then world fact, which gives every claim the number it
  already showed.
- New domain functions, all pure: `numberedClaims`, `appendClaim`,
  `insertClaimAfter(claims, number, section)`, `removeClaimAt`,
  `moveClaimToSection`, `updateClaimAt`, `otherFactualitySection` and
  `FACTUALITY_SECTIONS`. `numberedClaims` returns only each claim and its
  number; section position comes from the array index.
- `tests/state/evaluationStore.test.ts` — an old and a new saved worksheet both
  load with the expected sections and numbers.
- `tests/domain/factualAccuracy.test.ts` — the sequence, the move, the insert
  and remove shifts, and per-claim numbers in both outputs.
- `tests/integration/factuality.test.tsx` — moving claim 2 to World Fact
  Correctness leaves Account at Claim 1 and Claim 3, shows Claim 2 in World Fact
  with its text, a new claim takes the next free number, and both windows print
  the same united objective claims list.
