import Link from 'next/link';
import shows from '../schedule.json';
export default function Schedule() {
  return <><h1>Festival schedule</h1><ul>{shows.map(s => <li key={s.id}>
    <Link href={`/event/${s.id}`}>{s.artist}</Link> · {s.time} · {s.stage}
  </li>)}</ul></>;
}
