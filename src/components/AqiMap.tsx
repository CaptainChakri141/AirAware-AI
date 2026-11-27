"use client";

import { useEffect, useRef } from "react";
import { getCpcbStyle } from "@/lib/cpcb-aqi";
import { escapeHtml } from "@/lib/sanitize";
import type { AirQualitySnapshot, LocationOption } from "@/types/airaware";

interface AqiMapProps {
  activeSnapshot: AirQualitySnapshot;
  comparisonSnapshots: AirQualitySnapshot[];
  onSelectLocation?: (loc: LocationOption) => void;
}

export default function AqiMap({
  activeSnapshot,
  comparisonSnapshots,
  onSelectLocation,
}: AqiMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function renderMap() {
      const L = await import("leaflet");
      if (cancelled || !containerRef.current) return;

      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }

      const map = L.map(containerRef.current, {
        center: [activeSnapshot.location.lat, activeSnapshot.location.lon],
        zoom: 11,
        scrollWheelZoom: false,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 18,
      }).addTo(map);

      const allSnapshots = [
        activeSnapshot,
        ...comparisonSnapshots.filter(
          (s) => s.location.id !== activeSnapshot.location.id
        ),
      ];

      allSnapshots.forEach((snap, idx) => {
        const style = getCpcbStyle(snap.category);
        const isPrimary = idx === 0;
        const circle = L.circleMarker([snap.location.lat, snap.location.lon], {
          radius: isPrimary ? 18 : 13,
          color: isPrimary ? "#0f172a" : style.accentHex,
          weight: isPrimary ? 3 : 2,
          fillColor: style.accentHex,
          fillOpacity: 0.78,
        }).addTo(map);

        const safeName = escapeHtml(snap.location.name);
        const safeCategory = escapeHtml(snap.category);
        const safeAqi = Number(snap.aqi);
        const safePm25 = Number(snap.pollutants.pm25);
        const safePm10 = Number(snap.pollutants.pm10);

        circle.bindPopup(
          `<div style="font-family:sans-serif;min-width:160px">
            <div style="font-weight:700;font-size:13px;margin-bottom:2px">${safeName}</div>
            <div style="font-size:12px">CPCB AQI: <strong>${safeAqi}</strong> (${safeCategory})</div>
            <div style="font-size:11px;color:#475569">PM2.5: ${safePm25} &micro;g/m&sup3; | PM10: ${safePm10} &micro;g/m&sup3;</div>
            ${snap.isDemoData ? '<div style="font-size:10px;color:#b45309;margin-top:3px">DEMO DATA</div>' : ""}
          </div>`
        );

        if (isPrimary) {
          circle.openPopup();
        } else if (onSelectLocation) {
          circle.on("click", () => onSelectLocation(snap.location));
        }
      });

      mapRef.current = map;
    }

    renderMap();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [activeSnapshot, comparisonSnapshots, onSelectLocation]);

  return (
    <div
      ref={containerRef}
      role="region"
      tabIndex={0}
      className="h-72 w-full rounded-2xl border border-slate-200 bg-slate-100 overflow-hidden z-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
      aria-label={`Interactive air quality map centered on ${activeSnapshot.location.name}, current AQI ${activeSnapshot.aqi}`}
    />
  );
}
