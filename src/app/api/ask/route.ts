import { aiGraph } from "../../lib/ai/graph";

export async function POST(req: Request) {
  const { query } = await req.json();
  if (!query) {
    return new Response(JSON.stringify({ error: "Missing query" }), { status: 400 });
  }
  const result = await aiGraph.invoke({ query, response: "" });
  return Response.json({ response: result.response });
}