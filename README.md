# 🏀 NBA Lineup Analyzer

Explore and compare NBA lineup performance side-by-side using real season stats.

## Features

- **Team selection** – Pick any NBA franchise for each lineup slot
- **Lineup builder** – Assemble a 5-player unit (PG / SG / SF / PF / C) from the team's roster
- **Side-by-side comparison** – View totals and averages for PTS, REB, AST, STL, BLK, TO, FG%, 3P%, FT%, and MIN
- **Edge indicators** – Instantly see which lineup wins each statistical category
- **Season filter** – Switch between the 2019–2023 NBA seasons

## Tech stack

| Layer | Choice |
|---|---|
| Framework | [React 19](https://react.dev/) via [Vite](https://vitejs.dev/) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/) |
| Data | [balldontlie API](https://www.balldontlie.io/) (free, no auth required) |

## Getting started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

The app will be available at `http://localhost:5173` (dev) or `http://localhost:4173` (preview).

## How to use

1. Choose a **Season** in the top-right dropdown.
2. Under **Lineup A**, select a team and pick one player per position.
3. Under **Lineup B**, select a different team (or the same) and build a second lineup.
4. The **Lineup Comparison** table updates automatically, highlighting which lineup wins each stat category.

## Project structure

```
src/
  services/
    nbaApi.js           # balldontlie API wrapper (teams, players, season averages)
  components/
    TeamSelector.jsx    # Team dropdown
    LineupBuilder.jsx   # 5-slot position picker
    LineupComparison.jsx # Side-by-side stats table
  App.jsx               # Application shell & state management
  main.jsx              # React entry point
  index.css             # Tailwind CSS import
```
