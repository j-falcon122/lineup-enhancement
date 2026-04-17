import { useState, useEffect } from 'react';
import TeamSelector from './components/TeamSelector';
import LineupBuilder from './components/LineupBuilder';
import LineupComparison from './components/LineupComparison';
import { fetchTeams, fetchPlayersByTeam, fetchSeasonAverages } from './services/nbaApi';

const SEASONS = [2023, 2022, 2021, 2020, 2019];
const EMPTY_LINEUP = [null, null, null, null, null];

export default function App() {
  const [teams, setTeams] = useState([]);
  const [season, setSeason] = useState(2023);

  const [teamA, setTeamA] = useState(null);
  const [playersA, setPlayersA] = useState([]);
  const [lineupA, setLineupA] = useState([...EMPTY_LINEUP]);

  const [teamB, setTeamB] = useState(null);
  const [playersB, setPlayersB] = useState([]);
  const [lineupB, setLineupB] = useState([...EMPTY_LINEUP]);

  const [statsMap, setStatsMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load teams on mount
  useEffect(() => {
    fetchTeams()
      .then(setTeams)
      .catch((e) => setError(e.message));
  }, []);

  // Load players when team A changes
  useEffect(() => {
    if (!teamA) return;
    fetchPlayersByTeam(teamA.id)
      .then(setPlayersA)
      .catch((e) => setError(e.message));
  }, [teamA]);

  // Load players when team B changes
  useEffect(() => {
    if (!teamB) return;
    fetchPlayersByTeam(teamB.id)
      .then(setPlayersB)
      .catch((e) => setError(e.message));
  }, [teamB]);

  // Fetch stats whenever lineups or season change
  useEffect(() => {
    const ids = [...new Set([...lineupA, ...lineupB].filter(Boolean))];
    if (!ids.length) return;

    let cancelled = false;

    async function loadStats() {
      setLoading(true);
      setError(null);
      try {
        const averages = await fetchSeasonAverages(ids, season);
        if (!cancelled) {
          const map = {};
          averages.forEach((s) => { map[s.player_id] = s; });
          setStatsMap(map);
        }
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadStats();
    return () => { cancelled = true; };
  }, [lineupA, lineupB, season]);

  function handleSelectTeamA(team) {
    setTeamA(team);
    setPlayersA([]);
    setLineupA([...EMPTY_LINEUP]);
  }

  function handleSelectTeamB(team) {
    setTeamB(team);
    setPlayersB([]);
    setLineupB([...EMPTY_LINEUP]);
  }

  const allPlayers = [...playersA, ...playersB.filter(
    (pb) => !playersA.find((pa) => pa.id === pb.id)
  )];

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              🏀 NBA Lineup Analyzer
            </h1>
            <p className="text-sm text-gray-400 mt-0.5">
              Compare lineup performance across different team configurations
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-400 font-medium">Season</label>
            <select
              className="bg-gray-800 text-white border border-gray-600 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              value={season}
              onChange={(e) => setSeason(Number(e.target.value))}
            >
              {SEASONS.map((s) => (
                <option key={s} value={s}>{s}–{String(s + 1).slice(2)}</option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {/* Error banner */}
        {error && (
          <div className="bg-red-900/40 border border-red-700 text-red-300 rounded-lg px-4 py-3 text-sm flex items-start gap-2">
            <span className="mt-0.5">⚠️</span>
            <div>
              <strong>Error:</strong> {error}
              <button
                className="ml-3 underline text-red-400 hover:text-red-200"
                onClick={() => setError(null)}
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Team selectors */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 space-y-4">
            <TeamSelector
              teams={teams}
              selectedTeam={teamA}
              onSelect={handleSelectTeamA}
              label="Lineup A — Team"
            />
            {teamA && playersA.length > 0 && (
              <LineupBuilder
                players={playersA}
                lineup={lineupA}
                onLineupChange={setLineupA}
                label="Lineup A"
                accentColor="text-orange-400"
              />
            )}
            {teamA && playersA.length === 0 && (
              <p className="text-gray-500 text-sm">Loading players…</p>
            )}
          </div>

          <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 space-y-4">
            <TeamSelector
              teams={teams}
              selectedTeam={teamB}
              onSelect={handleSelectTeamB}
              label="Lineup B — Team"
            />
            {teamB && playersB.length > 0 && (
              <LineupBuilder
                players={playersB}
                lineup={lineupB}
                onLineupChange={setLineupB}
                label="Lineup B"
                accentColor="text-sky-400"
              />
            )}
            {teamB && playersB.length === 0 && (
              <p className="text-gray-500 text-sm">Loading players…</p>
            )}
          </div>
        </section>

        {/* Comparison table */}
        <section className="bg-gray-900 rounded-xl border border-gray-800 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white">Lineup Comparison</h2>
            {loading && (
              <span className="text-sm text-gray-400 animate-pulse">Loading stats…</span>
            )}
          </div>
          <LineupComparison
            lineup1={lineupA}
            lineup2={lineupB}
            statsMap={statsMap}
            players={allPlayers}
          />
        </section>

        {/* Legend */}
        <section className="bg-gray-900 rounded-xl border border-gray-800 p-5">
          <h2 className="text-base font-bold text-white mb-3">How it works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-gray-400">
            <div className="flex gap-2">
              <span className="text-orange-400 font-bold">1.</span>
              Select a team and pick 5 players for <strong className="text-orange-400">Lineup A</strong>.
            </div>
            <div className="flex gap-2">
              <span className="text-sky-400 font-bold">2.</span>
              Select a team and pick 5 players for <strong className="text-sky-400">Lineup B</strong>.
            </div>
            <div className="flex gap-2">
              <span className="text-green-400 font-bold">3.</span>
              The comparison table shows per-lineup totals (PTS, REB, AST, STL, BLK, TO) and averages (shooting %, MIN) based on individual season averages.
            </div>
          </div>
          <p className="text-xs text-gray-600 mt-3">
            Data provided by the{' '}
            <a
              href="https://www.balldontlie.io"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-gray-400"
            >
              balldontlie API
            </a>
            . Stats reflect per-game season averages for the selected season.
          </p>
        </section>
      </main>
    </div>
  );
}
