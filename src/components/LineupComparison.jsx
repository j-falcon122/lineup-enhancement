const STAT_LABELS = {
  pts: 'PTS',
  reb: 'REB',
  ast: 'AST',
  stl: 'STL',
  blk: 'BLK',
  turnover: 'TO',
  fg_pct: 'FG%',
  fg3_pct: '3P%',
  ft_pct: 'FT%',
  min: 'MIN',
};

function avg(statKey, statsMap, playerIds) {
  const vals = playerIds
    .map((id) => statsMap[id]?.[statKey])
    .filter((v) => v != null && !isNaN(v));
  if (!vals.length) return null;
  return vals.reduce((sum, v) => sum + Number(v), 0) / vals.length;
}

function total(statKey, statsMap, playerIds) {
  const vals = playerIds
    .map((id) => statsMap[id]?.[statKey])
    .filter((v) => v != null && !isNaN(v));
  if (!vals.length) return null;
  return vals.reduce((sum, v) => sum + Number(v), 0);
}

function fmt(value, key) {
  if (value == null) return '—';
  if (['fg_pct', 'fg3_pct', 'ft_pct'].includes(key)) {
    return (value * 100).toFixed(1) + '%';
  }
  if (key === 'min') {
    return value.toFixed(1);
  }
  return value.toFixed(1);
}

const SUMMED_STATS = ['pts', 'reb', 'ast', 'stl', 'blk', 'turnover'];
const AVERAGED_STATS = ['fg_pct', 'fg3_pct', 'ft_pct', 'min'];

function lineupValue(statKey, statsMap, playerIds) {
  if (SUMMED_STATS.includes(statKey)) return total(statKey, statsMap, playerIds);
  return avg(statKey, statsMap, playerIds);
}

export default function LineupComparison({ lineup1, lineup2, statsMap, players }) {
  const playerMap = Object.fromEntries(players.map((p) => [p.id, p]));
  const ids1 = lineup1.filter(Boolean);
  const ids2 = lineup2.filter(Boolean);

  const hasData1 = ids1.length > 0;
  const hasData2 = ids2.length > 0;

  if (!hasData1 && !hasData2) {
    return (
      <div className="text-center text-gray-500 py-8">
        Select players for both lineups to see the comparison.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-700">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-800 text-gray-300">
            <th className="px-4 py-3 text-left font-semibold">Stat</th>
            <th className="px-4 py-3 text-center font-semibold text-orange-400">Lineup A</th>
            <th className="px-4 py-3 text-center font-semibold text-sky-400">Lineup B</th>
            <th className="px-4 py-3 text-center font-semibold text-gray-400">Edge</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(STAT_LABELS).map(([key, label], i) => {
            const v1 = lineupValue(key, statsMap, ids1);
            const v2 = lineupValue(key, statsMap, ids2);

            const higherIsBetter = key !== 'turnover';

            let edge = null;
            if (v1 != null && v2 != null) {
              if (higherIsBetter) {
                edge = v1 > v2 ? 'A' : v2 > v1 ? 'B' : '—';
              } else {
                edge = v1 < v2 ? 'A' : v2 < v1 ? 'B' : '—';
              }
            }

            const win1 = edge === 'A';
            const win2 = edge === 'B';

            return (
              <tr key={key} className={i % 2 === 0 ? 'bg-gray-900' : 'bg-[#1a1f2e]'}>
                <td className="px-4 py-2.5 text-gray-400 font-medium">
                  {label}
                  {SUMMED_STATS.includes(key) && (
                    <span className="ml-1 text-xs text-gray-600">(total)</span>
                  )}
                  {AVERAGED_STATS.includes(key) && (
                    <span className="ml-1 text-xs text-gray-600">(avg)</span>
                  )}
                </td>
                <td
                  className={`px-4 py-2.5 text-center font-mono ${
                    win1 ? 'text-orange-400 font-bold' : 'text-white'
                  }`}
                >
                  {fmt(v1, key)}
                </td>
                <td
                  className={`px-4 py-2.5 text-center font-mono ${
                    win2 ? 'text-sky-400 font-bold' : 'text-white'
                  }`}
                >
                  {fmt(v2, key)}
                </td>
                <td className="px-4 py-2.5 text-center">
                  {edge === 'A' && (
                    <span className="text-xs font-bold text-orange-400 bg-orange-400/10 px-2 py-0.5 rounded">
                      A
                    </span>
                  )}
                  {edge === 'B' && (
                    <span className="text-xs font-bold text-sky-400 bg-sky-400/10 px-2 py-0.5 rounded">
                      B
                    </span>
                  )}
                  {edge === '—' && <span className="text-gray-600">—</span>}
                  {edge == null && <span className="text-gray-600">—</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Lineup rosters */}
      <div className="grid grid-cols-2 gap-0 border-t border-gray-700">
        <div className="p-4 border-r border-gray-700">
          <p className="text-xs font-bold text-orange-400 uppercase mb-2">Lineup A Players</p>
          {ids1.length ? (
            <ul className="space-y-1">
              {ids1.map((id) => {
                const p = playerMap[id];
                return (
                  <li key={id} className="text-sm text-gray-300">
                    {p ? `${p.first_name} ${p.last_name}` : `Player #${id}`}
                    {statsMap[id] && (
                      <span className="text-gray-500 text-xs ml-2">
                        {fmt(statsMap[id].pts, 'pts')} pts /{' '}
                        {fmt(statsMap[id].reb, 'reb')} reb /{' '}
                        {fmt(statsMap[id].ast, 'ast')} ast
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-gray-600 text-sm">No players selected</p>
          )}
        </div>
        <div className="p-4">
          <p className="text-xs font-bold text-sky-400 uppercase mb-2">Lineup B Players</p>
          {ids2.length ? (
            <ul className="space-y-1">
              {ids2.map((id) => {
                const p = playerMap[id];
                return (
                  <li key={id} className="text-sm text-gray-300">
                    {p ? `${p.first_name} ${p.last_name}` : `Player #${id}`}
                    {statsMap[id] && (
                      <span className="text-gray-500 text-xs ml-2">
                        {fmt(statsMap[id].pts, 'pts')} pts /{' '}
                        {fmt(statsMap[id].reb, 'reb')} reb /{' '}
                        {fmt(statsMap[id].ast, 'ast')} ast
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-gray-600 text-sm">No players selected</p>
          )}
        </div>
      </div>
    </div>
  );
}
