import { jsonResponse, errorResponse, supabase } from './_lib/db';

export const config = {
  runtime: 'edge',
};

interface Warehouse {
  id: string;
  name: string;
  location: string;
  capacity: number;
  current_utilization: number;
  status: string;
}

interface Dock {
  id: string;
  warehouse_id: string;
  dock_number: number;
  status: string;
  current_order_id: string | null;
}

const MOCK_WAREHOUSES: Warehouse[] = [
  { id: 'w1', name: 'Seifert Hub Ulm', location: 'Ulm, Germany', capacity: 500, current_utilization: 380, status: 'normal' },
  { id: 'w2', name: 'Seifert Hub Bremen', location: 'Bremen, Germany', capacity: 400, current_utilization: 320, status: 'normal' },
  { id: 'w3', name: 'Seifert Hub Leipzig', location: 'Leipzig, Germany', capacity: 350, current_utilization: 295, status: 'congested' },
  { id: 'w4', name: 'Seifert Hub Katowice', location: 'Katowice, Poland', capacity: 300, current_utilization: 210, status: 'normal' },
];

const MOCK_DOCKS: Dock[] = [
  { id: 'd1', warehouse_id: 'w1', dock_number: 1, status: 'available', current_order_id: null },
  { id: 'd2', warehouse_id: 'w1', dock_number: 2, status: 'occupied', current_order_id: 'o2' },
  { id: 'd3', warehouse_id: 'w1', dock_number: 3, status: 'available', current_order_id: null },
  { id: 'd4', warehouse_id: 'w2', dock_number: 1, status: 'available', current_order_id: null },
  { id: 'd5', warehouse_id: 'w3', dock_number: 1, status: 'occupied', current_order_id: 'o4' },
];

export default async function handler() {
  try {
    let warehouses: Warehouse[] = MOCK_WAREHOUSES;
    let docks: Dock[] = MOCK_DOCKS;

    try {
      const { data: whData } = await supabase.from('warehouses').select('*');
      if (whData && whData.length > 0) {
        warehouses = whData.map((w: any) => ({
          id: w.id,
          name: w.name,
          location: w.location,
          capacity: w.capacity,
          current_utilization: w.current_utilization,
          status: w.status,
        }));
      }
    } catch {}

    try {
      const { data: dockData } = await supabase.from('docks').select('*');
      if (dockData && dockData.length > 0) {
        docks = dockData.map((d: any) => ({
          id: d.id,
          warehouse_id: d.warehouse_id,
          dock_number: d.dock_number,
          status: d.status,
          current_order_id: d.current_order_id,
        }));
      }
    } catch {}

    return jsonResponse({ warehouses, docks });
  } catch (err) {
    return errorResponse('Failed to fetch warehouse data', 500);
  }
}