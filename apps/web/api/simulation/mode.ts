import { jsonResponse, errorResponse } from '../_lib/db';

export const config = {
  runtime: 'edge',
};

export default async function handler(req: Request) {
  const mode = process.env.SIMULATION_MODE || 'real';

  if (req.method === 'GET') {
    return jsonResponse({ mode });
  }

  if (req.method === 'POST') {
    try {
      const body = await req.json();
      const newMode = body.mode;

      if (newMode !== 'real' && newMode !== 'simulation') {
        return errorResponse('Invalid mode. Use "real" or "simulation"', 400);
      }

      // Note: In serverless env vars can't be changed at runtime,
      // so we return the new mode for the frontend to track locally
      return jsonResponse({
        mode: newMode,
        message: `Switched to ${newMode} mode (session-level)`,
      });
    } catch {
      return errorResponse('Invalid request body', 400);
    }
  }

  return errorResponse('Method not allowed', 405);
}