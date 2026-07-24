<p align="center">
    <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/images/chest-lockup-dark-animated.svg">
        <source media="(prefers-color-scheme: light)" srcset="docs/images/chest-lockup-light-animated.svg">
        <img alt="Chest CLI" src="docs/images/chest-lockup-dark-animated.svg" width="300">
    </picture>
    <br />
    A terminal-based tool for tracking expressed breast milk bags. Log new bags, mark them as used, and view stats to know which bags to use first.
</p>

## Table of Contents

- [How to Use](#how-to-use)
- [Features](#features)
- [Our Workflow](#our-workflow)
- [What's Next](#whats-next)

## How to Use

```bash
git clone https://github.com/DanArpoika/chest.git
cd chest
npm install
npm run build
npm start
```

Data is stored locally in `data.json`.

![Chest freezer full of milk bricks](docs/images/chest-freezer-of-milk-bricks.JPG)

## Features

### Enter Data

- **Expressed Date** — shows a ±4 day date picker; the default is the day _after_ the most recent expressed date already in the store (or today if the store is empty)
- **Freeze Date** — manual entry, defaults to today
- **Amount (oz)** — numeric input
- **Bag Identifier** — any string label (e.g. A1, A, or 1)
- **Quantity** — enter `3` to create 3 identical bag entries at once

### Use Data

1. Pick a bag identifier from a searchable list (shows available count per ID)
2. Select one or more unused entries via checkbox
3. Selected entries are marked as used with the current date

### View Global Stats

- Shows the top 5 bag identifiers ranked by total unused ounces
- Shows the 5 oldest bag identifiers by expressed date (use these first)

### View Bag Stats

- Pick a bag identifier from a searchable list
- See a summary: total entries, total ounces, used vs. unused counts
- View a table of all entries with expressed date, freeze date, amount, and status

## Our Workflow

My wife wanted to have enough breast milk stored to last until our son turned 1. Here's how we did it.

### Collecting

We'd store expressed milk in the fridge, usually in a mason jar for the first pump of the day, then in pump bottles for the rest. We labeled bottles and jars with painter's tape (the date expressed). It worked really well and never stuck too hard afterwards. Throughout the day, or when we noticed, as pump bottles reached the same cold fridge temp as the mason jars, we'd combine them.

### Bagging Milk

![Bagging day](docs/images/bagging-milk.jpg)

Every 2ish days we'd freeze the milk (always before the 4 day mark when fridge stored milk should be frozen or used). Early on, bag sizes varied, but we found 5oz bags stored well for us in pencil boxes. Depending on the pencil box, 4-5 bags alternated and laying flat froze well together.

![Pencil box in fridge freezer](docs/images/milk-bags-in-pencil-box.jpg)

We'd bag the milk and store them in pencil cases in the fridge's freezer. On the pencil boxes we wrote what was in them (date expressed, date frozen, # bags).

### Moving To The Chest Freezer

The next time we bagged milk we'd move the previous batch to our chest freezer.

We put 10 milk bags (when they were 5oz bags)upright in a large gallon ziplock and stored them in the chest freezer. We labeled the gallon bags with an alphanumeric sequence: A1, B1, C1...Z1, then A2, B2, etc.

As we moved the frozen bags into the ziplock, we would use the label on the pencil boxes to enter the data into the CLI.

![Milk brick labeled W4](docs/images/milk-brick.JPG)

### Tracking

Using Chest we could see the number of days of supply and identify when we had enough for my wife to start weaning. When we started using the milk, we also used Chest to track what had been used and how much we had left.

### Whats Next

Now that we're officially only using the milk we have stored, I'm publishing this tool and thinking of what I would have liked to have had.

- Feeding Stages - daily consumption rates over time
- Supply Through Date - the date you want the supply to last until (1st birthday, 18 months, etc.)
- Improved Supply Display - something like "Days of Supply: 120 (Goal: 150 days until Apr 1)", or a current % of goal
- Allow for units selection: ml or oz
- Publish as npm package
- Custom store interface with mysql/postgres as first new options
