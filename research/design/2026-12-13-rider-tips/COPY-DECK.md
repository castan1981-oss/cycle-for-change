# Ride tips and race reviews: approved copy and spec

Cadence's Creative Ruling 010-B, "Rider intelligence, not ratings" (Dec 13, 2026), after Robert: "People who put on group
rides might get angry." Creative approved; Robert's founder authorization was his sending the ruling to build it. This is
the copy deck and creative spec for `/review/`, the "Riders say" block on ride pages, the check-in's tip step and the
campaign. When the shared deck (`design/COPY-DECK.md`, `design/CREATIVE-SPEC.md`, held in PR #287) merges, this moves
into it as its own section.

Principle: inform the rider, respect the organizer, strengthen the community. Volunteer ride organizers are community
partners, not businesses being evaluated.

## Group rides: four taps and one tip

| Text | Status |
|---|---|
| Was the pace as posted? About right / Faster / Slower / Not posted | **Approved** (010-B §02) |
| Did the group regroup? Yes / Sometimes / No / N/A | **Approved** |
| Good for a first group ride? Yes / Maybe / Not really | **Approved** |
| How big was the group? Under 10 / 10–25 / 26–50 / 51+ | **Approved** |
| One tip for the next rider (optional) | **Approved** |
| Did you feel welcome? · Would you go back? (group rides) | **Out**: removed entirely, not kept as private questions |

Code: `tools/lib/reviews.js` `QUESTIONS.ride` (form v 3). Answers sent with the v 2 questions are read back as they were
asked and never counted as answers to these (010-B §08).

## Ride pages: Riders say

| Text | Status |
|---|---|
| Riders say | **Approved** section title (010-B §03) |
| From one rider so far. · From N riders. | The count of approved tips, so one tip never reads as everyone |
| Pace · Regroups · First group ride · Group size, each with every answer and its count | Observations, not judgments |
| Run this ride? If a tip is out of date, tell us. | **Approved** host copy (010-B §04), linked to the host correction form (`#fix`) |
| Pass on a tip | The ride page's button to `/review/?ride=<slug>` |
| Star ratings, scores, rankings, approval percentages, negative verdicts, comparisons between organizers, "would ride it again" | **Out** (010-B §03) |

Tips that go after a person or accuse anyone of something are not posted (the dashboard says so beside Post it).

## Races and organized events

The four questions approved in Ruling 010-A stay: Was the course as described? · Was the event well organized? · Did you
feel welcome? · Would you do it again? They show as a race review, never mixed with group-ride tips. Revisit after launch.

## The review page (`cycleforchange.org/review`, URL unchanged)

| Text | Status |
|---|---|
| Ride it. / Pass it on. (the plate on "Pass it on.") | **Approved** headline (010-B §06) |
| Group ride tips and race reviews | Label and page title |
| Riders helping riders find the right group ride or race. Four taps and a line. | Carried (Directive 010) |
| Watch it happen. | Carried, the closing line on this page only (010-A) |

## The campaign

| Slide | Text | Status |
|---|---|---|
| 1 | What should the next rider know? | **Approved** (010-B §06) |
| 2 | Four taps and a line. That's it. + the four approved group-ride questions + Anything the next rider should know? → One tip for the next rider | **Approved** |
| 3 | Not every ride is for everyone. That's the point. / Coffee pace to race pace / Help the next rider find their fit. | Unchanged (010-B: consistent with the ruling) |
| 4 | Ride it. / Pass it on. · cycleforchange.org/review · Link in bio. | **Approved** |
| Story | Group ride tips and race reviews · Ride it. / Pass it on. · Riders helping riders find the right group ride or race. · Four taps and a line. No account, no name. · Tap the link. | **Approved** headline; the rest carried |

Art direction (010-B §07): the established CFC foundation. Underground cycling editorial, his own photography, restrained
Overpass, After Hours and the approved pink, no photographic overlays beyond what was approved, no survey-app or
review-platform look. One cyclist passing knowledge to another.

## Still open from earlier rulings

- Robert approved the staging screens, the four slides and the Story on Dec 13, 2026 ("I approve these"), and the page went live (PR #297).
- A review Robert posts goes on the site through the hourly job within a day (no GitHub key is set in Netlify).
