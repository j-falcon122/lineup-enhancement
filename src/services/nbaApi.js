const BASE_URL = 'https://www.balldontlie.io/api/v1';

async function apiFetch(path) {
  const response = await fetch(`${BASE_URL}${path}`);
  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }
  return response.json();
}

export async function fetchTeams() {
  const data = await apiFetch('/teams?per_page=30');
  return data.data.sort((a, b) => a.full_name.localeCompare(b.full_name));
}

export async function fetchPlayersByTeam(teamId) {
  const data = await apiFetch(`/players?team_ids[]=${teamId}&per_page=100`);
  return data.data.sort((a, b) =>
    a.last_name.localeCompare(b.last_name) || a.first_name.localeCompare(b.first_name)
  );
}

export async function fetchSeasonAverages(playerIds, season = 2023) {
  if (!playerIds.length) return [];
  const query = playerIds.map((id) => `player_ids[]=${id}`).join('&');
  const data = await apiFetch(`/season_averages?season=${season}&${query}`);
  return data.data;
}
