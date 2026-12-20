import { jsonResponse, errorResponse } from '../_lib/db';

export const config = {
  runtime: 'edge',
};

export default async function handler(req: Request) {
  if (req.method !== 'POST') {
    return errorResponse('Method not allowed', 405);
  }

  return jsonResponse({
    status: 'reset',
    message: 'Simulation state reset',
    timestamp: new Date().toISOString(),
  });
}