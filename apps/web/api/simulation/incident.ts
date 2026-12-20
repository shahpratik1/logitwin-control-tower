import { jsonResponse, errorResponse } from '../_lib/db';

export const config = {
  runtime: 'edge',
};

export default async function handler(req: Request) {
  if (req.method !== 'POST') {
    return errorResponse('Method not allowed', 405);
  }

  try {
    const body = await req.json();

    return jsonResponse({
      incident_id: `inc-${Date.now()}`,
      incident_type: body.incident_type || 'unknown',
      target_id: body.target_id || null,
      severity: body.severity || 'high',
      status: 'active',
      timestamp: new Date().toISOString(),
    });
  } catch {
    return errorResponse('Invalid request body', 400);
  }
}