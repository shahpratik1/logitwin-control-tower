import { jsonResponse, errorResponse } from '../_lib/db';

export const config = {
  runtime: 'edge',
};

let tickCounter = 0;

const EVENT_TYPES = [
  'VehicleEnRoute',
  'OrderPickedUp',
  'OrderDelivered',
  'DelayAlert',
  'DockAvailable',
  'FuelLow',
];

function getRandomEvents() {
  const count = Math.floor(Math.random() * 4) + 1;
  const events: string[] = [];
  for (let i = 0; i < count; i++) {
    events.push(EVENT_TYPES[Math.floor(Math.random() * EVENT_TYPES.length)]);
  }
  return events;
}

export default async function handler(req: Request) {
  if (req.method !== 'POST') {
    return errorResponse('Method not allowed', 405);
  }

  tickCounter += 1;
  const events = getRandomEvents();

  return jsonResponse({
    tick_id: tickCounter,
    events_generated: events.length,
    events,
    mode: process.env.SIMULATION_MODE || 'simulation',
    timestamp: new Date().toISOString(),
  });
}