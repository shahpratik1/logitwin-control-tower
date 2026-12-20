import { jsonResponse, errorResponse, supabase } from './_lib/db';

export const config = {
  runtime: 'edge',
};

interface Order {
  id: string;
  order_number: string;
  customer: string;
  origin: string;
  destination: string;
  status: string;
  scheduled_pickup: string;
  scheduled_delivery: string;
  actual_pickup: string | null;
  actual_delivery: string | null;
  vehicle_id: string | null;
  weight_kg: number;
  priority: string;
}

const MOCK_ORDERS: Order[] = [
  { id: 'o1', order_number: 'ORD-0001', customer: 'BMW Group', origin: 'Ulm', destination: 'Berlin', status: 'pending', scheduled_pickup: new Date(Date.now() + 86400000).toISOString(), scheduled_delivery: new Date(Date.now() + 172800000).toISOString(), actual_pickup: null, actual_delivery: null, vehicle_id: null, weight_kg: 12500, priority: 'express' },
  { id: 'o2', order_number: 'ORD-0002', customer: 'Mercedes-Benz', origin: 'Stuttgart', destination: 'Munich', status: 'in_transit', scheduled_pickup: new Date(Date.now() - 3600000).toISOString(), scheduled_delivery: new Date(Date.now() + 7200000).toISOString(), actual_pickup: new Date(Date.now() - 1800000).toISOString(), actual_delivery: null, vehicle_id: 'v1', weight_kg: 8500, priority: 'high' },
  { id: 'o3', order_number: 'ORD-0003', customer: 'Volkswagen', origin: 'Bremen', destination: 'Hamburg', status: 'delivered', scheduled_pickup: new Date(Date.now() - 172800000).toISOString(), scheduled_delivery: new Date(Date.now() - 86400000).toISOString(), actual_pickup: new Date(Date.now() - 150000000).toISOString(), actual_delivery: new Date(Date.now() - 90000000).toISOString(), vehicle_id: 'v2', weight_kg: 22000, priority: 'normal' },
  { id: 'o4', order_number: 'ORD-0004', customer: 'Siemens', origin: 'Katowice', destination: 'Dresden', status: 'delayed', scheduled_pickup: new Date(Date.now() - 7200000).toISOString(), scheduled_delivery: new Date(Date.now() + 3600000).toISOString(), actual_pickup: null, actual_delivery: null, vehicle_id: null, weight_kg: 15000, priority: 'high' },
  { id: 'o5', order_number: 'ORD-0005', customer: 'Bosch', origin: 'Ulm', destination: 'Frankfurt', status: 'assigned', scheduled_pickup: new Date(Date.now() + 3600000).toISOString(), scheduled_delivery: new Date(Date.now() + 10800000).toISOString(), actual_pickup: null, actual_delivery: null, vehicle_id: 'v3', weight_kg: 6500, priority: 'normal' },
];

export default async function handler() {
  try {
    let orders: Order[] = MOCK_ORDERS;

    try {
      const { data } = await supabase.from('orders').select('*').order('scheduled_pickup', { ascending: false });
      if (data && data.length > 0) {
        orders = data.map((o: any) => ({
          id: o.id,
          order_number: o.order_number,
          customer: o.customer,
          origin: o.origin,
          destination: o.destination,
          status: o.status,
          scheduled_pickup: o.scheduled_pickup,
          scheduled_delivery: o.scheduled_delivery,
          actual_pickup: o.actual_pickup,
          actual_delivery: o.actual_delivery,
          vehicle_id: o.vehicle_id,
          weight_kg: o.weight_kg,
          priority: o.priority,
        }));
      }
    } catch {
      // Use mock data
    }

    return jsonResponse(orders);
  } catch (err) {
    return errorResponse('Failed to fetch orders', 500);
  }
}