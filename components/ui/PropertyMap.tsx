"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";

interface PropertyMapProps {
  latitude: number;
  longitude: number;
  title: string;
}

export default function PropertyMap({ latitude, longitude, title }: PropertyMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !mapContainerRef.current) return;

    let cancelled = false;
    let mapInstance: any = null;

    // Dynamically import leaflet on the client side
    import("leaflet").then((L) => {
      if (cancelled || !mapContainerRef.current) return;

      // Initialize Leaflet map
      const map = L.map(mapContainerRef.current, {
        zoomControl: false,
      }).setView([latitude, longitude], 15);

      mapInstance = map;

      // Add CartoDB Positron tile layer (minimalistic, elegant, light-gray theme)
      L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20
      }).addTo(map);

      // Add zoom control at bottom-right
      L.control.zoom({
        position: "bottomright"
      }).addTo(map);

      // Custom CSS-based marker icon matching Material Design 3 and Luxe Estate theme
      const customIcon = L.divIcon({
        className: "custom-map-marker",
        html: `
          <div class="flex items-center justify-center w-10 h-10 rounded-full bg-primary text-white border-2 border-white shadow-lg relative">
            <span class="material-symbols-outlined text-[20px]">location_on</span>
            <div class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-primary rotate-45 border-r border-b border-white/20"></div>
          </div>
        `,
        iconSize: [40, 40],
        iconAnchor: [20, 44],
        popupAnchor: [0, -44],
      });

      // Add marker
      const marker = L.marker([latitude, longitude], { icon: customIcon }).addTo(map);
      
      // Add custom styled popup
      marker.bindPopup(`
        <div class="p-1 min-w-[120px]">
          <h4 class="font-semibold text-sm text-slate-800 mb-0.5">${title}</h4>
          <p class="text-xs text-slate-500 m-0">Ubicación aproximada</p>
        </div>
      `);

      setIsLoaded(true);
    });

    return () => {
      cancelled = true;
      if (mapInstance) {
        mapInstance.remove();
        mapInstance = null;
      }
    };
  }, [latitude, longitude, title]);

  return (
    <div className="relative w-full h-[350px] md:h-[450px] rounded-2xl overflow-hidden border border-outline/10 bg-surface-container-low">
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-surface-container-low text-on-surface-variant/70 text-sm">
          Cargando mapa...
        </div>
      )}
      <div ref={mapContainerRef} className="w-full h-full z-10" />
    </div>
  );
}

