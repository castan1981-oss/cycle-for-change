# Hub scores

Written by `python3 scripts/score-hubs.py` on 2026-12-17 (Phoenix). Don't edit by hand.
Score out of 100: 40 built (built ÷ built + new planned) · 30 passing the page check · 20 checked in the last 90 days · 10 linked from the hub. Weakest first.

| Score | Hub | Hub page | Built | New planned | Refreshes | Passing | Fresh | Linked | Queue items |
|---:|---|---|---:|---:|---:|---:|---:|---:|---|
| 0 | Chino Valley town guide | — | 0 | 4 | 0 | 0% | 0% | 0% | TWN-03 |
| 0 | Monterey town guide | — | 0 | 4 | 0 | 0% | 0% | 0% | TWN-02 |
| 0 | Toronto and Montréal (Friends for Life) | — | 0 | 2 | 0 | 0% | 0% | 0% | FRT-11 |
| 60 | Emporia town guide | `/towns/kansas/emporia/` | 4 | 4 | 3 | 100% | 0% | 100% | TWN-01 |
| 60 | New York town guide | `/towns/new-york/new-york/` | 4 | 4 | 4 | 100% | 0% | 100% | FRT-09, FRT-10 |
| 62 | Arizona event pages, 2027 | `/events/state/arizona/` | 1 | 19 | 0 | 100% | 100% | 100% | EVT-01, EVT-08, EVT-09, EVT-10, EVT-11, EVT-12, EVT-13, EVT-14, EVT-15 |
| 77 | Event pages for the 2027 rides Robert is doing | `/events/2027/riding/` | 5 | 7 | 0 | 100% | 100% | 100% | EVT-01, EVT-02, EVT-03, EVT-04, EVT-05, EVT-06, EVT-07 |
| 90 | Phoenix metro group rides | `/rides/az/phoenix/` | 57 | 17 | 1 | 96% | 100% | 100% | PHX-01, PHX-02, PHX-03, PHX-04, PHX-05, PHX-06, PHX-08, PHX-09 |
| 92 | Palm Springs town guide | `/towns/california/palm-springs/` | 8 | 0 | 8 | 75% | 100% | 100% | FRT-01, FRT-02 |
| 95 | Tucson group rides | `/rides/az/tucson/` | 18 | 2 | 0 | 100% | 94% | 100% | TUS-01, TUS-02 |
| 96 | Ojai town guide | `/towns/california/ojai/` | 8 | 0 | 3 | 88% | 100% | 100% | FRT-05 |
| 96 | Phoenix town guide | `/towns/arizona/phoenix/` | 8 | 1 | 8 | 100% | 100% | 100% | PHX-10, PHX-11, PHX-12 |
| 96 | San Francisco town guide | `/towns/california/san-francisco/` | 8 | 0 | 8 | 88% | 100% | 100% | FRT-06, FRT-07 |
| 100 | Guerneville town guide | `/towns/california/guerneville/` | 8 | 0 | 3 | 100% | 100% | 100% | FRT-08 |
| 100 | Los Angeles town guide | `/towns/california/los-angeles/` | 8 | 0 | 8 | 100% | 100% | 100% | FRT-03, FRT-04 |
| 100 | Tucson town guide | `/towns/arizona/tucson/` | 8 | 0 | 8 | 100% | 100% | 100% | TUS-03, TUS-04 |

## What pulls each hub down

### Emporia town guide (60)
- checked more than 90 days ago or undated: 4 pages (oldest: `/towns/kansas/emporia/`, 2026-09-15)

### New York town guide (60)
- checked more than 90 days ago or undated: 4 pages (oldest: `/towns/new-york/new-york/`, 2026-09-15)

### Phoenix metro group rides (90)
- fails the page check: `/rides/phoenix-az-cycle-for-change-fruit-loop/`: the Checked box has no source links (outbound links in the line, a details.sources fold, or each place card's own site)
- fails the page check: `/rides/scottsdale-az-phoenix-hiking-biking-group-tuesday-night-ride/`: L1 a raw calendar feed is a button or the check link: https://www.meetup.com/phoenix-hiking-biking-and-everythinging-group/events/ical  [msp.bike]

### Palm Springs town guide (92)
- fails the page check: `/towns/california/palm-springs/coffee/`: the Checked box has no source links (outbound links in the line, a details.sources fold, or each place card's own site)
- fails the page check: `/towns/california/palm-springs/restaurants/`: the Checked box has no source links (outbound links in the line, a details.sources fold, or each place card's own site)

### Tucson group rides (95)
- checked more than 90 days ago or undated: 1 page (oldest: `/rides/tucson-az-fuga-southside-ride/`, 2026-09-15)

### Ojai town guide (96)
- fails the page check: `/towns/california/ojai/culture/`: the Checked box has no source links (outbound links in the line, a details.sources fold, or each place card's own site)

### San Francisco town guide (96)
- fails the page check: `/towns/california/san-francisco/coffee/`: the Checked box has no source links (outbound links in the line, a details.sources fold, or each place card's own site)
