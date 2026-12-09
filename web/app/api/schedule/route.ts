import shows from "../../../schedule.json";
import { filterByStage } from "../../../lib/schedule.cjs";

export function GET(request: Request) {
  const stage = new URL(request.url).searchParams.get("stage");
  return Response.json(filterByStage(shows, stage));
}
