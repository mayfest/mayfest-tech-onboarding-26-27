import {
  originFor,
  gradeApp,
  gradeTests,
} from "../../../lib/submission-grader.cjs";
export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  try {
    const reader = req.body?.getReader();
    if (!reader) throw Error("Missing submission.");
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const r = await reader.read();
      if (r.done) break;
      size += r.value.length;
      if (size > 65536) {
        await reader.cancel();
        throw Error("Submission exceeds 64 KB.");
      }
      chunks.push(r.value);
    }
    const body = JSON.parse(Buffer.concat(chunks).toString());
    const rows =
      body.kind === "tests"
        ? gradeTests(body.cases)
        : body.kind === "app"
          ? await gradeApp(originFor(body.url))
          : null;
    if (!rows) throw Error("Unknown assignment.");
    return Response.json(
      { rubric: "2026-27.v1", rows },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Could not grade submission." },
      { status: 400 },
    );
  }
}
