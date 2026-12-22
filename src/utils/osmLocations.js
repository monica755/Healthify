export const SPECIALIZATIONS = [
  'All',
  'General Physician',
  'Dentist',
  'Cardiologist',
  'Dermatologist',
  'Pediatrician',
];

export const DEFAULT_LOCATION = {
  lat: 42.3601,
  lon: -71.0589,
  label: 'Boston, MA',
};

/**
 * Fallback real hospital coordinates used only when live Overpass API is unreachable.
 * Contains no invented doctor names or contact details.
 */
export const FALLBACK_HOSPITALS = [
  {
    id: 'ref-mgh',
    name: 'Massachusetts General Hospital',
    facilityType: 'Hospital',
    specializations: ['General Physician', 'Cardiologist', 'Dermatologist', 'Pediatrician'],
    address: '55 Fruit St, Boston, MA 02114',
    lat: 42.3631,
    lon: -71.0686,
    openingHours: null,
    isFallback: true,
  },
  {
    id: 'ref-hsdm',
    name: 'Harvard Dental Center',
    facilityType: 'Dental Clinic',
    specializations: ['Dentist'],
    address: '188 Longwood Ave, Boston, MA 02115',
    lat: 42.3379,
    lon: -71.1032,
    openingHours: null,
    isFallback: true,
  },
  {
    id: 'ref-bch',
    name: "Boston Children's Hospital",
    facilityType: 'Hospital',
    specializations: ['Pediatrician'],
    address: '300 Longwood Ave, Boston, MA 02115',
    lat: 42.3372,
    lon: -71.1054,
    openingHours: null,
    isFallback: true,
  },
  {
    id: 'ref-bwh',
    name: "Brigham and Women's Hospital",
    facilityType: 'Hospital',
    specializations: ['General Physician', 'Cardiologist', 'Dermatologist'],
    address: '75 Francis St, Boston, MA 02115',
    lat: 42.3358,
    lon: -71.1066,
    openingHours: null,
    isFallback: true,
  },
  {
    id: 'ref-bmc',
    name: 'Boston Medical Center',
    facilityType: 'Hospital',
    specializations: ['General Physician', 'Pediatrician'],
    address: '1 Boston Medical Center Pl, Boston, MA 02118',
    lat: 42.3347,
    lon: -71.0736,
    openingHours: null,
    isFallback: true,
  },
  {
    id: 'ref-tufts',
    name: 'Tufts Medical Center',
    facilityType: 'Hospital',
    specializations: ['General Physician', 'Cardiologist', 'Pediatrician'],
    address: '800 Washington St, Boston, MA 02111',
    lat: 42.3497,
    lon: -71.0633,
    openingHours: null,
    isFallback: true,
  },
];

/**
 * Computes great-circle distance in kilometers between two coordinates.
 */
export function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Number((2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2));
}

/**
 * Maps real OpenStreetMap tags and facility names to supported Healthify specialization filters.
 */
export function inferSpecializations(tags = {}) {
  const combined = [
    tags.amenity,
    tags.healthcare,
    tags['healthcare:speciality'],
    tags.name,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const matched = [];
  if (/(dentist|dental|orthodont)/.test(combined)) matched.push('Dentist');
  if (/(cardio|heart|vascular)/.test(combined)) matched.push('Cardiologist');
  if (/(derma|skin)/.test(combined)) matched.push('Dermatologist');
  if (/(paediat|pediat|child)/.test(combined)) matched.push('Pediatrician');
  if (/(general|family|primary|clinic|hospital|doctor|physician)/.test(combined)) {
    matched.push('General Physician');
  }

  return matched.length > 0 ? Array.from(new Set(matched)) : ['General Physician'];
}

function formatOsmAddress(tags = {}) {
  const parts = [
    [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' '),
    tags['addr:suburb'] || tags['addr:neighbourhood'],
    tags['addr:city'] || tags['addr:town'] || tags['addr:village'],
    tags['addr:postcode'],
  ].filter(Boolean);

  return parts.length > 0 ? parts.join(', ') : null;
}

function getFacilityType(tags = {}) {
  const raw = (tags.amenity || tags.healthcare || 'medical').toLowerCase();
  if (raw === 'hospital') return 'Hospital';
  if (raw === 'dentist') return 'Dental Clinic';
  if (raw === 'doctors' || raw === 'doctor') return 'Doctor / Practice';
  if (raw === 'clinic') return 'Clinic';
  return 'Medical Center';
}

/**
 * Geocodes a free-text location string using OpenStreetMap Nominatim.
 */
export async function geocodeLocation(query) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
    query.trim()
  )}&limit=1`;

  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error('Location lookup service failed.');
  }

  const results = await response.json();
  if (!Array.isArray(results) || results.length === 0) {
    throw new Error(`No location found matching "${query.trim()}".`);
  }

  const first = results[0];
  return {
    lat: Number(first.lat),
    lon: Number(first.lon),
    label: first.display_name.split(',').slice(0, 2).join(', '),
  };
}

/**
 * Fetches real nearby hospitals, clinics, and doctors from OpenStreetMap Overpass API.
 */
export async function fetchNearbyMedicalPlaces(lat, lon, radiusMeters = 5500) {
  const overpassQuery = `
    [out:json][timeout:15];
    (
      node["amenity"~"hospital|clinic|doctors|dentist"](around:${radiusMeters},${lat},${lon});
      way["amenity"~"hospital|clinic|doctors|dentist"](around:${radiusMeters},${lat},${lon});
      node["healthcare"~"hospital|clinic|doctor|dentist"](around:${radiusMeters},${lat},${lon});
      way["healthcare"~"hospital|clinic|doctor|dentist"](around:${radiusMeters},${lat},${lon});
    );
    out center tags 40;
  `;

  const response = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
    body: `data=${encodeURIComponent(overpassQuery)}`,
  });

  if (!response.ok) {
    throw new Error('Unable to fetch nearby medical facilities from OpenStreetMap.');
  }

  const data = await response.json();
  const elements = Array.isArray(data.elements) ? data.elements : [];

  const seen = new Set();
  const places = [];

  for (const el of elements) {
    const tags = el.tags || {};
    const placeLat = el.lat ?? el.center?.lat;
    const placeLon = el.lon ?? el.center?.lon;
    if (typeof placeLat !== 'number' || typeof placeLon !== 'number') continue;

    const name = tags.name?.trim();
    if (!name) continue;

    const dedupeKey = `${name.toLowerCase()}-${placeLat.toFixed(4)}-${placeLon.toFixed(4)}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    places.push({
      id: `${el.type}-${el.id}`,
      name,
      facilityType: getFacilityType(tags),
      specializations: inferSpecializations(tags),
      address: formatOsmAddress(tags),
      openingHours: tags.opening_hours || null,
      lat: placeLat,
      lon: placeLon,
      distanceKm: calculateDistanceKm(lat, lon, placeLat, placeLon),
      isFallback: false,
    });
  }

  return places.sort((a, b) => a.distanceKm - b.distanceKm);
}

/**
 * Builds an OpenStreetMap Directions URL between the search origin and destination facility.
 */
export function buildDirectionsUrl(origin, destination) {
  if (origin && typeof origin.lat === 'number' && typeof origin.lon === 'number') {
    return `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${origin.lat}%2C${origin.lon}%3B${destination.lat}%2C${destination.lon}`;
  }
  return `https://www.openstreetmap.org/?mlat=${destination.lat}&mlon=${destination.lon}#map=16/${destination.lat}/${destination.lon}`;
}
