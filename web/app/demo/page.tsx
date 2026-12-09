import Link from "next/link";
import shows from "../../schedule.json";
import { filterByStage } from "../../lib/schedule.cjs";

export default function Schedule({
  searchParams,
}: {
  searchParams: { stage?: string | string[] };
}) {
  const stage = [searchParams.stage].flat()[0] ?? "";
  const visible = filterByStage(shows, stage);
  const stages = Array.from(new Set(shows.map((s) => s.stage)));
  return (
    <main className="demo">
      <Link href="/instructions/project-instructions/step-2">
        ← Back to the mobile exercise
      </Link>
      <h1>Festival schedule</h1>
      <p>Find a set by stage, then select an artist for details.</p>
      <form action="/demo">
        <label htmlFor="stage">Stage</label>
        <select
          id="stage"
          name="stage"
          defaultValue={
            stages.find(
              (s) => s.toLowerCase() === stage.trim().toLowerCase(),
            ) ?? (stage.trim() ? stage : "")
          }
        >
          <option value="">All stages</option>
          {stages.map((s) => (
            <option key={s}>{s}</option>
          ))}
          {stage.trim() &&
            !stages.some(
              (s) => s.toLowerCase() === stage.trim().toLowerCase(),
            ) && <option>{stage}</option>}
        </select>
        <button>Show sets</button>
      </form>
      {visible.length ? (
        <ul>
          {visible.map((s) => (
            <li key={s.id}>
              <Link href={"/event/" + s.id}>{s.artist}</Link> · {s.time} ·{" "}
              {s.stage}
            </li>
          ))}
        </ul>
      ) : (
        <p>
          No sets on this stage. <Link href="/demo">See all stages</Link>
        </p>
      )}
    </main>
  );
}
