import { jsonResponse, errorResponse, supabase } from './_lib/db';

export const config = {
  runtime: 'edge',
};

interface Kpis {
  on_time_rate: number;
  capacity_utilization: number;
  active_vehicles: number;
  pending_orders: number;
  delay_alerts: number;
  warehouse_efficiency: number;
  mode: string;
}

export default async function handler() {
  try {
    const mode = process.env.SIMULATION_MODE || 'real';

    // Try to fetch real counts from Supabase
    let activeVehicles = 20;
    let pendingOrders = 50;
    let delayAlerts = 3;

    try {
      const { count: vCount } = await supabase
        .from('vehicles')
        .select('*', { count: 'exact', head: true });
      if (vCount) activeVehicles = vCount;

      const { count: oCount } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending');
      if (oCount) pendingOrders = oCount;

      const { count: dCount } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'delayed');
      if (dCount) delayAlerts = dCount;
    } catch {
      // Use defaults if DB not available
    }

    const kpis: Kpis = {
      on_time_rate: 94.2,
      capacity_utilization: 78.5,
      active_vehicles: activeVehicles,
      pending_orders: pendingOrders,
      delay_alerts: delayAlerts,
      warehouse_efficiency: 88.1,
      mode,
    };

    return jsonResponse(kpis);
  } catch (err) {
    return errorResponse('Failed to fetch KPIs', 500);
  }
}