import { llmsFull, text } from '../lib/llms';
export const GET = async () => text(await llmsFull());
