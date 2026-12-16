export const stops: Record<string, [number, number]> = {
  Harbor: [66, 214],
  Market: [178, 214],
  Central: [314, 214],
  Garden: [430, 214],
  Summit: [548, 214],
  Museum: [178, 66],
  Lake: [314, 66],
  Library: [314, 334],
  Pier: [440, 334],
  Park: [548, 66],
  Stadium: [66, 334],
};
export const lines = [
  {
    id: "L1",
    name: "Crosstown",
    color: "#d94c26",
    path: ["Harbor", "Market", "Central", "Garden", "Summit"],
    minutes: [6, 7, 5, 9],
    headway: 15,
    offset: 0,
  },
  {
    id: "L2",
    name: "Waterfront",
    color: "#2564cf",
    path: ["Museum", "Lake", "Central", "Library", "Pier"],
    minutes: [7, 8, 9, 6],
    headway: 20,
    offset: 5,
  },
  {
    id: "L3",
    name: "Park loop",
    color: "#07846b",
    path: ["Stadium", "Market", "Museum", "Park", "Summit"],
    minutes: [9, 6, 19, 10],
    headway: 30,
    offset: 10,
  },
];
export type Leg = {
  line: string;
  from: string;
  to: string;
  depart: number;
  arrive: number;
  path: string[];
};
export function time(t: number) {
  return (
    [Math.floor(t / 60) % 24, t % 60]
      .map((v) => String(v).padStart(2, "0"))
      .join(":") + (t >= 1440 ? " +1" : "")
  );
}
// Each direction dispatches from its terminal between 05:00 and midnight.
function rides(from: string, at: number) {
  const result: Leg[] = [];
  for (const line of lines)
    for (const reverse of [false, true]) {
      const path = reverse ? line.path.toReversed() : line.path;
      const minutes = reverse ? line.minutes.toReversed() : line.minutes;
      const i = path.indexOf(from);
      if (i < 0) continue;
      const elapsed = minutes.slice(0, i).reduce((a, b) => a + b, 0);
      const first = 300 + line.offset;
      const dispatch =
        first +
        Math.max(0, Math.ceil((at - first - elapsed) / line.headway)) *
          line.headway;
      if (dispatch > 1440) continue;
      const depart = dispatch + elapsed;
      let arrive = depart;
      for (let j = i + 1; j < path.length; j++) {
        arrive += minutes[j - 1];
        result.push({
          line: line.id,
          from,
          to: path[j],
          depart,
          arrive,
          path: path.slice(i, j + 1),
        });
      }
    }
  return result;
}
export function routes(from: string, to: string, at: number) {
  if (from === to || at < 300 || at >= 1440) return [];
  const choices: Leg[][] = [];
  for (const leg of rides(from, at)) {
    if (leg.to === to) choices.push([leg]);
    else
      for (const next of rides(leg.to, leg.arrive + 4)) {
        if (
          next.to === to &&
          leg.line !== next.line &&
          !next.path.includes(from)
        )
          choices.push([leg, next]);
      }
  }
  return choices.sort(
    (a, b) => a.at(-1)!.arrive - b.at(-1)!.arrive || a.length - b.length,
  );
}
