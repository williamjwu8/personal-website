"use client";

import { Clock3 } from "lucide-react";
import { FaSpotify } from "react-icons/fa6";
import { useEffect, useState } from "react";

type Song = { playedAt: number | null; playing: boolean; name: string; artist: string; url: string };

function listeningLabel(song: Song, now: number) {
  if (song.playing) return "currently listening";
  if (!song.playedAt) return null;
  const minutes = Math.max(0, Math.floor((now - song.playedAt) / 60000));
  if (minutes >= 1440) return null;
  if (!minutes) return "last played · just now";
  return minutes < 60 ? `last played · ${minutes} min ago` : `last played · ${Math.floor(minutes / 60)} hr ago`;
}

export function Status() {
  const [now, setNow] = useState(0);
  const [time, setTime] = useState("");
  const [song, setSong] = useState<Song | null>();
  useEffect(() => {
    const controller = new AbortController();
    let clock: Intl.DateTimeFormat | undefined;
    const tick = () => {
      setNow(Date.now());
      if (clock) setTime(clock.format(new Date()).toLowerCase());
    };
    function refresh() {
      if (document.hidden) return;
      tick();
      const options = { signal: controller.signal };
      fetch("/api/timezone", options).then(r => r.json()).then(({ zone }) => {
        clock = new Intl.DateTimeFormat("en-US", {
          timeZone: zone, hour: "numeric", minute: "2-digit", timeZoneName: "short",
        });
        tick();
      }).catch(() => {});
      fetch("/api/music", options)
        .then(async response => setSong(response.ok ? (await response.json()).track : undefined))
        .catch(() => setSong(undefined));
    }
    refresh();
    const timer = setInterval(tick, 1000);
    const poll = setInterval(refresh, 30000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      clearInterval(timer);
      clearInterval(poll);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const label = song && listeningLabel(song, now);
  return (
    <section aria-label="updates" className="mx-auto flex max-w-xl justify-between gap-6 border-t border-line pt-6 pb-12 text-sm max-[420px]:flex-col">
      {song !== undefined && (
        <div className="min-w-0">
          <div className="mb-1 flex items-center gap-2 text-muted">
            <FaSpotify size={16} className="shrink-0" aria-hidden />
            {label ?? "nothing recently!"}
          </div>
          {song && label && (
            <a href={song.url} className="block truncate hover:underline underline-offset-4" title={song.name + " · " + song.artist}>
              {song.name} · {song.artist}
            </a>
          )}
        </div>
      )}
      <div className="shrink-0 min-[421px]:ml-auto min-[421px]:text-right">
        <div className="mb-1 flex items-center gap-2 text-muted">
          <Clock3 size={15} aria-hidden /> local time
        </div>
        <span className="tabular-nums">{time || "—"}</span>
      </div>
    </section>
  );
}
