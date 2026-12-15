import {
  projectSummaryResponse,
  type SummaryRouteContext,
} from "../summary-response";

export function GET(_request: Request, { params }: SummaryRouteContext) {
  return projectSummaryResponse(params, "markdown");
}
