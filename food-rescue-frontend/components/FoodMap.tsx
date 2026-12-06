"use client";

import { useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
} from "react-leaflet";

import L from "leaflet";

const markerIcon = L.icon({
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

interface FoodMapProps {
  latitude?: number | null;
  longitude?: number | null;
  locationName?: string;
  selectable?: boolean;
  onLocationSelect?: (lat: number, lng: number) => void;
}

function LocationSelector({
  onSelect,
}: {
  onSelect: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng);
    },
  });

  return null;
}

export default function FoodMap({
  latitude = 31.326,
  longitude = 75.5762,
  locationName = "Selected Location",
  selectable = false,
  onLocationSelect,
}: FoodMapProps) {
  const [position, setPosition] = useState<[number, number] | null>(
    latitude && longitude ? [latitude, longitude] : null
  );

  function handleMapClick(lat: number, lng: number) {
    setPosition([lat, lng]);
    onLocationSelect?.(lat, lng);
  }

  return (
    <div className="w-full overflow-hidden rounded-xl border border-[#D4AF37]">
      {selectable && (
        <p className="bg-[#064E3B] p-3 text-center text-sm text-white">
          Click anywhere on the map to select your organization location.
        </p>
      )}

      <div className="h-[350px] w-full">
        <MapContainer
          center={[latitude, longitude]}
          zoom={13}
          scrollWheelZoom={true}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {selectable && onLocationSelect && (
            <LocationSelector onSelect={handleMapClick} />
          )}

          {position && (
            <Marker position={position} icon={markerIcon}>
              <Popup>{locationName}</Popup>
            </Marker>
          )}
        </MapContainer>
      </div>

      {selectable && position && (
        <div className="bg-[#F5F0E4] p-3 text-center text-sm text-[#064E3B]">
          <p className="font-semibold">Location selected successfully!</p>
          <p>Latitude: {position[0].toFixed(6)}</p>
          <p>Longitude: {position[1].toFixed(6)}</p>
        </div>
      )}
    </div>
  );
}