import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { getCategoryColor } from '@/lib/utils';

interface ActivityLocation {
  lat: number;
  lng: number;
  address?: string;
}

interface MapActivity {
  id: string;
  title: string;
  description?: string;
  time?: string;
  cost?: number;
  category?: string;
  location?: ActivityLocation;
}

interface MapViewProps {
  activities: MapActivity[];
  center?: { lat: number; lng: number };
  zoom?: number;
}

export function MapView({ activities, center, zoom = 12 }: MapViewProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const [mapLoaded, setMapLoaded] = useState(false);

  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

  useEffect(() => {
    if (!mapContainer.current || map.current || !token) return;

    mapboxgl.accessToken = token;

    const defaultCenter: [number, number] = center
      ? [center.lng, center.lat]
      : [0, 0];

    const m = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/light-v11',
      center: defaultCenter,
      zoom,
      attributionControl: false,
    });

    m.addControl(new mapboxgl.NavigationControl(), 'top-right');

    m.on('load', () => {
      setMapLoaded(true);
    });

    map.current = m;

    return () => {
      m.remove();
      map.current = null;
    };
  }, [token]);

  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    const validActivities = activities.filter(
      (a) => a.location && a.location.lat && a.location.lng
    );

    if (validActivities.length === 0) return;

    const bounds = new mapboxgl.LngLatBounds();

    validActivities.forEach((activity) => {
      const { lat, lng } = activity.location!;
      const color = getCategoryColor(activity.category || 'other');

      const el = document.createElement('div');
      el.className = 'map-marker';
      el.style.cssText = `
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: ${color};
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.2);
        cursor: pointer;
        transition: transform 0.2s;
      `;
      el.addEventListener('mouseenter', () => {
        el.style.transform = 'scale(1.2)';
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = 'scale(1)';
      });

      const popup = new mapboxgl.Popup({ offset: 25, closeButton: false }).setHTML(`
        <div style="font-family: system-ui, sans-serif; padding: 4px; max-width: 200px;">
          <p style="font-weight: 600; font-size: 13px; margin: 0 0 4px;">${activity.title}</p>
          ${activity.description ? `<p style="font-size: 11px; color: #666; margin: 0 0 4px;">${activity.description}</p>` : ''}
          ${activity.time ? `<p style="font-size: 11px; color: #888; margin: 0;">🕐 ${activity.time}</p>` : ''}
          ${activity.cost ? `<p style="font-size: 11px; color: #888; margin: 0;">💰 $${activity.cost}</p>` : ''}
        </div>
      `);

      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat([lng, lat])
        .setPopup(popup)
        .addTo(map.current!);

      markersRef.current.push(marker);
      bounds.extend([lng, lat]);
    });

    if (validActivities.length > 0) {
      map.current.fitBounds(bounds, {
        padding: 60,
        maxZoom: 15,
      });
    }
  }, [activities, mapLoaded]);

  if (!token) {
    return (
      <div className="flex h-[400px] items-center justify-center rounded-xl bg-gray-100 dark:bg-gray-800">
        <p className="text-sm text-gray-500">Mapbox token not configured</p>
      </div>
    );
  }

  return (
    <div ref={mapContainer} className="h-[400px] w-full rounded-xl" />
  );
}
