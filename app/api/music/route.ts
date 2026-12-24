type Track = { id: string; name: string; type: string; artists: { name: string }[] };
let access: { token: string; until: number } | undefined;

async function song() {
  const { SPOTIFY_CLIENT_ID: id, SPOTIFY_REFRESH_TOKEN: refresh } = process.env;
  if (!id || !refresh) return undefined;
  if (!access || Date.now() >= access.until) {
    const response = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      body: new URLSearchParams({ grant_type: "refresh_token", client_id: id, refresh_token: refresh }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw Error();
    const data = await response.json();
    access = { token: data.access_token, until: Date.now() + (data.expires_in - 60) * 1000 };
  }
  const headers = { Authorization: `Bearer ${access.token}` };
  async function read(path: string) {
    const response = await fetch("https://api.spotify.com/v1/me/player/" + path, {
      headers, signal: AbortSignal.timeout(5000), cache: "no-store",
    });
    if (response.status === 401) access = undefined;
    if (!response.ok) throw Error();
    return response.status === 204 ? null : response.json();
  }
  const current = await read("currently-playing");
  // A paused track can still be the current item even when history lists an older song.
  const item: Track | undefined = current?.item;
  const active = item?.type === "track" && item.id ? item : undefined;
  const playing = Boolean(active && current.is_playing);
  const recent = active ? null : (await read("recently-played?limit=1"))?.items?.[0];
  const track: Track | undefined = active ?? recent?.track;
  if (!track?.id || track.type !== "track") return null;
  const playedAt = active ? current.timestamp : Date.parse(recent?.played_at);
  if (!playing && (!Number.isFinite(playedAt) || Date.now() - playedAt >= 86_400_000)) return null;
  return { playing, playedAt: playing ? null : playedAt, name: track.name, artist: track.artists.map(a => a.name).join(", "),
    url: `https://open.spotify.com/track/${track.id}` };
}

export async function GET() {
  const track = await song().catch(() => undefined);
  if (track === undefined) return new Response(null, { status: 503 });
  return Response.json({ track }, { headers: { "Cache-Control": "s-maxage=30" } });
}
