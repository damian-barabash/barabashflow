import { llmsShort, text } from '../lib/llms';
export const GET = async () => text(await llmsShort());
