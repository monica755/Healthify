import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { buildDirectionsUrl } from '../utils/osmLocations';

function createPinIcon(isActive) {
  const bg = isActive ? '#1B4332' : '#2D6A4F';
  const ring = isActive ? '#D8F3DC' : '#FFFFFF';
  const size = isActive ? 34 : 28;

  return L.divIcon({
    className: 'healthify-map-pin',
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${bg};border:3px solid ${ring};box-shadow:0 4px 10px rgba(27,67,50,0.35);display:flex;align-items:center;justify-content:center;color:#ffffff;font-weight:700;font-size:13px;">+</div>`,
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

function buildPopupElement(place, origin) {
  const container = document.createElement('div');
  container.style.fontFamily = 'var(--font-sans)';
  container.style.minWidth = '180px';

  const title = document.createElement('div');
  title.style.fontFamily = 'var(--font-display)';
  title.style.fontWeight = '700';
  title.style.color = '#1B4332';
  title.style.fontSize = '13px';
  title.textContent = place.name;
  container.appendChild(title);

  const meta = document.createElement('div');
  meta.style.color = '#2D6A4F';
  meta.style.fontSize = '11px';
  meta.style.fontWeight = '600';
  meta.style.marginTop = '2px';
  meta.textContent = `${place.facilityType} · ${place.specializations.join(', ')}`;
  container.appendChild(meta);

  if (place.address) {
    const addr = document.createElement('div');
    addr.style.color = '#4C6156';
    addr.style.fontSize = '11px';
    addr.style.marginTop = '4px';
    addr.textContent = place.address;
    container.appendChild(addr);
  }

  const link = document.createElement('a');
  link.href = buildDirectionsUrl(origin, place);
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = 'Get Directions →';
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
 * Interactive Leaflet + OpenStreetMap viewer showing the search origin and nearby medical facilities.
 */
export default function HospitalMap({ center, places, selectedPlaceId, onSelectPlace }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);
  const markersByIdRef = useRef({});

  // Initialize Leaflet map once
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

  // Re-center map when search location changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setView([center.lat, center.lon], 13, { animate: true });
  }, [center.lat, center.lon]);

  // Render origin + facility markers whenever places or active selection changes
  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;

    group.clearLayers();
    markersByIdRef.current = {};

    const originMarker = L.marker([center.lat, center.lon], {
      icon: createOriginIcon(),
      title: center.label || 'Search Location',
    });
    originMarker.bindTooltip(center.label || 'Search Location', { direction: 'top' });
    originMarker.addTo(group);

    for (const place of places) {
      const isActive = place.id === selectedPlaceId;
      const marker = L.marker([place.lat, place.lon], {
        icon: createPinIcon(isActive),
        title: place.name,
      });

      marker.bindPopup(() => buildPopupElement(place, center));
      marker.on('click', () => {
        if (onSelectPlace) onSelectPlace(place.id);
      });

      marker.addTo(group);
      markersByIdRef.current[place.id] = marker;
    }
  }, [center, places, selectedPlaceId, onSelectPlace]);

  // Pan to selected marker and open its popup
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedPlaceId) return;

    const target = markersByIdRef.current[selectedPlaceId];
    if (target) {
      map.panTo(target.getLatLng(), { animate: true });
      target.openPopup();
    }
  }, [selectedPlaceId]);

  return (
    <div className="overflow-hidden rounded-3xl border border-[#E6DEC8] bg-white shadow-xs">
      <div
        ref={containerRef}
        aria-label="OpenStreetMap showing nearby hospitals and doctors"
        className="h-[380px] w-full sm:h-[440px] lg:h-[520px] z-0"
      />
    </div>
  );
}
