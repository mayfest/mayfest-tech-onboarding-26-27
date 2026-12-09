import Link from "next/link";
import { notFound } from "next/navigation";
import shows from "../../../schedule.json";
export default function Detail({ params }: { params: { id: string } }) {
  const show = shows.find((s) => s.id === params.id);
  if (!show) notFound();
  return (
    <>
      <Link href="/demo">All sets</Link>
      <h1>{show.artist}</h1>
      <p>
        {show.stage} · {show.time}
      </p>
    </>
  );
}
