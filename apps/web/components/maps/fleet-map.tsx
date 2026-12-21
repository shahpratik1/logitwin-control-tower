"use client";

import { useEffect, useMemo } from "react";
import { divIcon, latLngBounds } from "leaflet";
import {
  MapContainer,
  Marker,
  Popup,
  ScaleControl,
  TileLayer,
  ZoomControl,
  useMap,
} from "react-leaflet";

export interface FleetMapVehicle {
  id: string;
  license_plate: string;
  vehicle_type: string;
  status: string;
  lat: number;
  lng: number;
  fuel_level: number;
}

const markerColors: Record<string, string> = {
  en_route: "#3f7652",
  loading: "#c48a38",
  unloading: "#8065a2",
  maintenance: "#bd604d",
  offline: "#68756e",
  idle: "#507d91",
};

function FitFleetBounds({ vehicles }: { vehicles: FleetMapVehicle[] }) {
  const map = useMap();

  useEffect(() => {
    const points = vehicles
      .filter((vehicle) => Number.isFinite(vehicle.lat) && Number.isFinite(vehicle.lng))
      .map((vehicle) => [vehicle.lat, vehicle.lng] as [number, number]);

    if (points.length > 0) {
      map.fitBounds(latLngBounds(points), { padding: [36, 36], maxZoom: 8 });
    }
  }, [map, vehicles]);

  return null;
}

export function FleetMap({ vehicles }: { vehicles: FleetMapVehicle[] }) {
  const validVehicles = useMemo(
    () => vehicles.filter((vehicle) => Number.isFinite(vehicle.lat) && Number.isFinite(vehicle.lng)),
    [vehicles],
  );

  return (
    <div className="fleet-map">
      <MapContainer
        center={[51.1, 10.4]}
        zoom={6}
        minZoom={4}
        maxZoom={18}
        scrollWheelZoom={false}
        zoomControl={false}
        className="h-full w-full"
        aria-label="OpenStreetMap showing fleet vehicle positions"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        <ZoomControl position="topright" />
        <ScaleControl position="bottomleft" />
        <FitFleetBounds vehicles={validVehicles} />
        {validVehicles.map((vehicle) => {
          const color = markerColors[vehicle.status] ?? "#68756e";
          const icon = divIcon({
            className: "fleet-vehicle-marker",
            html: `<span style="--fleet-marker-color:${color}"></span>`,
            iconSize: [20, 20],
            iconAnchor: [10, 10],
            popupAnchor: [0, -10],
          });

          return (
            <Marker key={vehicle.id} position={[vehicle.lat, vehicle.lng]} icon={icon}>
              <Popup>
                <div className="min-w-40">
                  <p className="font-semibold">{vehicle.license_plate}</p>
                  <p>{vehicle.vehicle_type} · {vehicle.status.replaceAll("_", " ")}</p>
                  <p>Fuel: {vehicle.fuel_level.toFixed(0)}%</p>
                  <p>{vehicle.lat.toFixed(4)}, {vehicle.lng.toFixed(4)}</p>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
