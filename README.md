# Household income within 800 m of anywhere in Adelaide

Households within 800 m of any spot in Greater Adelaide, by weekly household income from the 2021 Census, set against the whole city. Made with Within a radius in [Plotlay](https://www.getplotlay.com). **Live version, with the video:** [getplotlay.com/showcase/adelaide-income-nearby](https://www.getplotlay.com/showcase/adelaide-income-nearby/)

![Unley Park (A) against Elizabeth Grove (B), 800 m round each, in Plotlay](visuals/hero_16x9.jpg)

**Round Unley Park the middle household has an income of $2,499 a week (1,560 households within 800 m). Round Elizabeth Grove it is $782 (1,359 households). For all of Greater Adelaide, $1,559.** 35.3% of households round Unley Park are in the top band, $4,000 a week or more; 30.2% round Elizabeth Grove are under $500.

[![Open in Plotlay](https://img.shields.io/badge/Open_in-Plotlay-1d4f91)](https://app.plotlay.io/?example=adelaide-income-nearby&as=client)

| Weekly household income | Unley Park | Elizabeth Grove | Greater Adelaide |
|---|---:|---:|---:|
| $4,000+ | 35.3% | 1% | 9.6% |
| $3,000–3,999 | 9.4% | 1.7% | 9.8% |
| $2,000–2,999 | 15% | 7.1% | 19.7% |
| $1,500–1,999 | 10.6% | 7.9% | 12.3% |
| $1,000–1,499 | 11.4% | 18.7% | 16.6% |
| $500–999 | 11.9% | 33.3% | 19.2% |
| Under $500 | 6.5% | 30.2% | 12.7% |

At 2 km, Elizabeth Grove's median is $951 over 5,114 households. A circle over the middle of the city centre: $1,042, 30.6% under $500.

## How a circle is worked out

- Every SA1 wholly inside the circle counts in full. An SA1 the edge cuts counts for the share of its area inside (the exact area where the circle and the polygon overlap), assuming its households are spread evenly across it.
- The median is read from the bands: the band that holds the middle household, with incomes taken as spread evenly within it. For the whole city this gives $1,559 against the ABS's published $1,548.
- A grid index with sums per cell adds a circle up in about 0.012 ms over the 3,219 SA1s (32,804 circles in the scan behind `circles_800m.csv`).

## What's here

| File | What |
|---|---|
| [`data/sa1_household_income_2021.csv`](data/sa1_household_income_2021.csv) | Greater Adelaide's 3,219 SA1s: households by weekly household income band (G33 totals) |
| [`data/sa1_greater_adelaide.json`](data/sa1_greater_adelaide.json) | The SA1 outlines, simplified, with their codes and areas |
| [`data/circles_800m.csv`](data/circles_800m.csv) | 800 m circles every 400 m across the city with at least 1,500 households: median, households, top and bottom band shares |
| [`data/numbers.json`](data/numbers.json) | Every number on the page and in the video |
| [`scripts/`](scripts) | `fetch_areas.mjs` (the SA1s and suburbs from Plotlay's built-in ABS boundaries), `make_project.mjs` (the Plotlay example), `analyse.mjs` (the circles and the numbers, with Plotlay's own engine), `spec.json` (the bands and the colours). Run against a Plotlay checkout |
| [`visuals/`](visuals) | The app on a computer and a phone, and the video |

## Read it carefully

- Medians from bands are estimates; the Census publishes counts in bands, not each household's income.
- Households that did not state their income, or stated part of it, are left out: 499,077 of 536,156.
- An SA1 cut by the circle counts by area; where its homes sit in one corner the share will be off.
- Census night, August 2021, in 2021 dollars. Household income, not wealth.
