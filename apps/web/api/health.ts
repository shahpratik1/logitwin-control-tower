import { jsonResponse, errorResponse } from './_lib/db';

export const config = {
  runtime: 'edge',
};

export default async function handler() {
  if (process.env.VERCEL_ENV === 'production' && !process.env.SUPABASE_URL) {
    return errorResponse('Database not configured', 503);
  }

  return jsonResponse({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '0.1.0',
    mode: process.env.SIMULATION_MODE || 'real',
  });
}