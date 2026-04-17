export default function TeamSelector({ teams, selectedTeam, onSelect, label }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-semibold text-gray-300">{label}</label>
      <select
        className="bg-gray-800 text-white border border-gray-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
        value={selectedTeam?.id ?? ''}
        onChange={(e) => {
          const team = teams.find((t) => t.id === Number(e.target.value));
          onSelect(team ?? null);
        }}
      >
        <option value="">— Select a team —</option>
        {teams.map((team) => (
          <option key={team.id} value={team.id}>
            {team.full_name}
          </option>
        ))}
      </select>
    </div>
  );
}
