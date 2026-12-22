import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { buildGoogleMapsDirectionsUrl } from '../utils/gymLocations';

function createGymPinIcon(isActive) {
  const bg = isActive ? '#1B4332' : '#2D6A4F';
  const ring = isActive ? '#D8F3DC' : '#FFFFFF';
  const size = isActive ? 36 : 30;

  return L.divIcon({
    className: 'healthify-gym-pin',
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${bg};border:3px solid ${ring};box-shadow:0 4px 12px rgba(27,67,50,0.35);display:flex;align-items:center;justify-content:center;color:#ffffff;font-weight:700;font-size:13px;">★</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

function createOriginIcon() {
  return L.divIcon({
    className: 'healthify-origin-pin',
    html: `<div style="width:18px;height:18px;border-radius:9999px;background:#D97706;border:3px solid #FAF7F2;box-shadow:0 0 0 4px rgba(217,119,6,0.25);"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

function buildGymPopupElement(gym, origin) {
  const container = document.createElement('div');
  container.style.fontFamily = 'var(--font-sans)';
  container.style.minWidth = '200px';

  const title = document.createElement('div');
  title.style.fontFamily = 'var(--font-display)';
  title.style.fontWeight = '700';
  title.style.color = '#1B4332';
  title.style.fontSize = '13px';
  title.textContent = gym.name;
  container.appendChild(title);

  const meta = document.createElement('div');
  meta.style.color = '#2D6A4F';
  meta.style.fontSize = '11px';
  meta.style.fontWeight = '600';
  meta.style.marginTop = '2px';
  meta.textContent = `★ ${gym.rating} (${gym.reviewCount}) · ${gym.gymType}`;
  container.appendChild(meta);

  if (gym.address) {
    const addr = document.createElement('div');
    addr.style.color = '#4C6156';
    addr.style.fontSize = '11px';
    addr.style.marginTop = '4px';
    addr.textContent = gym.address;
    container.appendChild(addr);
  }

  if (gym.phone) {
    const phone = document.createElement('div');
    phone.style.color = '#4C6156';
    phone.style.fontSize = '11px';
    phone.style.marginTop = '2px';
    phone.textContent = `Tel: ${gym.phone}`;
    container.appendChild(phone);
  }

  const link = document.createElement('a');
  link.href = buildGoogleMapsDirectionsUrl(origin, gym);
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = 'Get Directions on Google Maps →';
  link.style.display = 'inline-block';
  link.style.marginTop = '8px';
  link.style.fontSize = '12px';
  link.style.fontWeight = '600';
  link.style.color = '#1B4332';
  link.style.textDecoration = 'underline';
  container.appendChild(link);

  return container;
}

/**
 * Interactive Leaflet + OpenStreetMap viewer showing the search origin and nearby gym pins.
 */
export default function GymMap({ center, gyms, selectedGymId, onSelectGym }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);
  const markersByIdRef = useRef({});

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [center.lat, center.lon],
      zoom: 13,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            map.invalidateSize();
          })
        : null;
    if (resizeObserver && containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      if (resizeObserver) resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
      markersByIdRef.current = {};
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setView([center.lat, center.lon], 13, { animate: true });
  }, [center.lat, center.lon]);

  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;

    group.clearLayers();
    markersByIdRef.current = {};

    const originMarker = L.marker([center.lat, center.lon], {
      icon: createOriginIcon(),
      title: center.label || 'Search Location',
    });
    originMarker.bindTooltip(center.label || 'Your Location', { direction: 'top' });
    originMarker.addTo(group);

    for (const gym of gyms) {
      const isActive = gym.id === selectedGymId;
      const marker = L.marker([gym.lat, gym.lon], {
        icon: createGymPinIcon(isActive),
        title: gym.name,
      });

      marker.bindPopup(() => buildGymPopupElement(gym, center));
      marker.on('click', () => {
        if (onSelectGym) onSelectGym(gym.id);
      });

      marker.addTo(group);
      markersByIdRef.current[gym.id] = marker;
    }
  }, [center, gyms, selectedGymId, onSelectGym]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedGymId) return;

    const target = markersByIdRef.current[selectedGymId];
    if (target) {
      map.setView(target.getLatLng(), Math.max(map.getZoom(), 14), { animate: true });
      target.openPopup();
    }
  }, [selectedGymId]);

  return (
    <div className="overflow-hidden rounded-3xl border border-[#E6DEC8] bg-white shadow-xs">
      <div
        ref={containerRef}
        aria-label="Interactive map showing nearby gyms"
        className="z-0 h-[380px] w-full sm:h-[440px] lg:h-[540px]"
      />
    </div>
  );
}
