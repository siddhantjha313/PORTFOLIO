import { NextResponse, type NextRequest } from "next/server";

/**
 * True 404 status for unknown case-study slugs. Under Cache Components an unknown slug renders the
 * not-found UI but streams with status 200; this proxy rewrites it to a missing route so the status is 404.
 * The matcher excludes the real slugs, so real case studies never run this code.
 * Keep the list in step with case-study projects (`caseStudy: true`) (tests/unit/proxy.test.ts checks it).
 */
export function proxy(request: NextRequest) {
  return NextResponse.rewrite(new URL("/__not-found", request.url));
}

export const config = {
  matcher: ["/projects/((?!(?:rag-llm-judge|ai-gym-tracker|job-agents|n8n-claude-mcp)$).+)"],
};
