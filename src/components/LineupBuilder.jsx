const POSITIONS = ['PG', 'SG', 'SF', 'PF', 'C'];

export default function LineupBuilder({ players, lineup, onLineupChange, label, accentColor }) {
  function handleSelect(index, playerId) {
    const id = Number(playerId);
    const updated = [...lineup];
    updated[index] = id || null;
    onLineupChange(updated);
  }

  const selectedIds = new Set(lineup.filter(Boolean));

  return (
    <div className="flex flex-col gap-3">
      <h2 className={`text-lg font-bold ${accentColor}`}>{label}</h2>
      {POSITIONS.map((pos, i) => (
        <div key={pos} className="flex items-center gap-3">
          <span className="w-8 text-xs font-bold text-gray-400 uppercase">{pos}</span>
          <select
            className="flex-1 bg-gray-800 text-white border border-gray-600 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            value={lineup[i] ?? ''}
            onChange={(e) => handleSelect(i, e.target.value)}
          >
            <option value="">— Pick a player —</option>
            {players.map((p) => {
              const isSelectedElsewhere = selectedIds.has(p.id) && lineup[i] !== p.id;
              return (
                <option key={p.id} value={p.id} disabled={isSelectedElsewhere}>
                  {p.first_name} {p.last_name}
                  {isSelectedElsewhere ? ' ✓' : ''}
                </option>
              );
            })}
          </select>
        </div>
      ))}
    </div>
  );
}
