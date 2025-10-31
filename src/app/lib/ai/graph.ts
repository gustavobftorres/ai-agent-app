import { StateGraph, START, END, Annotation } from '@langchain/langgraph';
import { queryIndex } from '../vector/pinecone';
import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.NEXT_PUBLIC_OPENAI_API_KEY! });

const GraphState = Annotation.Root({
  query: Annotation<string>(),
  response: Annotation<string>(),
});

async function aiNode(state: typeof GraphState.State) {
  const results = await queryIndex(state.query, 5);

  const messages = [
    { role: 'system' as const, content: 'You are an AI assistant.' },
    { role: 'user' as const, content: `${state.query}\nRelevant Data: ${JSON.stringify(results)}` },
  ];

  const completion = await openai.chat.completions.create({
    model: 'gpt-4',
    messages,
  });

  return { response: completion.choices[0].message.content || '' };
}

const workflow = new StateGraph(GraphState)
  .addNode('AI Processing', aiNode)
  .addEdge(START, 'AI Processing')
  .addEdge('AI Processing', END);

export const aiGraph = workflow.compile();