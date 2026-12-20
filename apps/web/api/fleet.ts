import { jsonResponse, errorResponse, supabase } from './_lib/db';

export const config = {
  runtime: 'edge',
};

interface Vehicle {
  id: string;
  license_plate: string;
  vehicle_type: string;
  status: string;
  lat: number;
  lng: number;
  eta: string | null;
  driver_name: string | null;
  fuel_level: number;
}

const MOCK_VEHICLES: Vehicle[] = [
  { id: 'v1', license_plate: 'SL-1001', vehicle_type: 'Semi-Trailer', status: 'en_route', lat: 48.4, lng: 9.9, eta: null, driver_name: 'Hans Müller', fuel_level: 78 },
  { id: 'v2', license_plate: 'SL-1002', vehicle_type: 'Box Truck', status: 'loading', lat: 48.5, lng: 9.1, eta: null, driver_name: 'Petra Schmidt', fuel_level: 92 },
  { id: 'v3', license_plate: 'SL-1003', vehicle_type: 'Refrigerated Truck', status: 'idle', lat: 50.8, lng: 7.1, eta: null, driver_name: 'Klaus Weber', fuel_level: 45 },
  { id: 'v4', license_plate: 'SL-1004', vehicle_type: 'Flatbed', status: 'unloading', lat: 51.2, lng: 17.0, eta: null, driver_name: 'Anna Kowalski', fuel_level: 61 },
  { id: 'v5', license_plate: 'SL-1005', vehicle_type: 'Semi-Trailer', status: 'maintenance', lat: 48.1, lng: 11.6, eta: null, driver_name: 'Tom Becker', fuel_level: 30 },
];

export default async function handler() {
  try {
    let vehicles: Vehicle[] = MOCK_VEHICLES;

    try {
      const { data } = await supabase.from('vehicles').select('*');
      if (data && data.length > 0) {
        vehicles = data.map((v: any) => ({
          id: v.id,
          license_plate: v.license_plate,
          vehicle_type: v.vehicle_type,
          status: v.status,
          lat: v.lat,
          lng: v.lng,
          eta: v.eta,
          driver_name: v.driver_name,
          fuel_level: v.fuel_level,
        }));
      }
    } catch {
      // Use mock data
    }

    return jsonResponse(vehicles);
  } catch (err) {
    return errorResponse('Failed to fetch fleet', 500);
  }
}