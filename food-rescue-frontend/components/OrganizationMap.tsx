"use client";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";

import L from "leaflet";
import { useEffect } from "react";

export interface Organization {
  organizationName: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  type: "NGO" | "RESTAURANT";
}

const restaurantIcon = L.icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const ngoIcon = L.icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function FitMarkers({ organizations }: { organizations: Organization[] }) {
  const map = useMap();

  useEffect(() => {
    if (organizations.length > 0) {
      const bounds = L.latLngBounds(
        organizations.map((org) => [
          org.latitude,
          org.longitude,
        ])
      );

      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 });
    }
  }, [organizations, map]);

  return null;
}

export default function OrganizationMap({
  organizations,
}: {
  organizations: Organization[];
}) {
  return (
    <div className="h-[500px] w-full overflow-hidden rounded-2xl border border-[#D4AF37]">
      <MapContainer
        center={[31.326, 75.5762]}
        zoom={10}
        scrollWheelZoom={true}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitMarkers organizations={organizations} />

        {organizations.map((org, index) => (
          <Marker
            key={`${org.type}-${index}`}
            position={[org.latitude, org.longitude]}
          icon={org.type === "NGO" ? ngoIcon : restaurantIcon}  
          >
            <Popup>
              <strong>{org.organizationName}</strong>
              <br />
              Type: {org.type}
              <br />
              Address: {org.address}
              <br />
              City: {org.city}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}