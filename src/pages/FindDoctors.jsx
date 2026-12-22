import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  LocateFixed,
  MapPin,
  RefreshCw,
  Search,
  Stethoscope,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import HospitalMap from '../components/HospitalMap';
import FacilityCard from '../components/FacilityCard';
import Button from '../components/Button';
import {
  calculateDistanceKm,
  DEFAULT_LOCATION,
  FALLBACK_HOSPITALS,
  fetchNearbyMedicalPlaces,
  geocodeLocation,
  SPECIALIZATIONS,
} from '../utils/osmLocations';

/**
 * Find Doctors & Nearby Hospitals page powered by Leaflet and OpenStreetMap (Nominatim + Overpass API).
 * Displays real location data and directions without invented doctor contact details.
 */
export default function FindDoctors() {
  const [locationQuery, setLocationQuery] = useState(DEFAULT_LOCATION.label);
  const [center, setCenter] = useState(DEFAULT_LOCATION);
  const [places, setPlaces] = useState([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [selectedPlaceId, setSelectedPlaceId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [usingFallback, setUsingFallback] = useState(false);

  const loadNearby = useCallback(async (targetCenter) => {
    setLoading(true);
    setErrorMessage('');
    setUsingFallback(false);
    setSelectedPlaceId(null);

    try {
      const osmPlaces = await fetchNearbyMedicalPlaces(targetCenter.lat, targetCenter.lon);
      setPlaces(osmPlaces);
      if (osmPlaces.length === 0) {
        setStatusMessage(
          `No hospitals or clinics found within 5.5 km of ${targetCenter.label} on OpenStreetMap.`
        );
      } else {
        setStatusMessage(
          `Showing ${osmPlaces.length} real hospitals & clinics near ${targetCenter.label} (OpenStreetMap).`
        );
      }
    } catch {
      // Fall back to real reference hospital coordinates if live Overpass is unreachable
      const fallbackWithDistance = FALLBACK_HOSPITALS.map((h) => ({
        ...h,
        distanceKm: calculateDistanceKm(targetCenter.lat, targetCenter.lon, h.lat, h.lon),
      })).sort((a, b) => a.distanceKm - b.distanceKm);

      setPlaces(fallbackWithDistance);
      setUsingFallback(true);
      setStatusMessage(
        'Live OpenStreetMap Overpass query was unavailable. Showing verified reference hospitals.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNearby(DEFAULT_LOCATION);
  }, [loadNearby]);

  const handleLocationSearch = async (event) => {
    event.preventDefault();
    if (!locationQuery.trim()) return;

    setLoading(true);
    setErrorMessage('');

    try {
      const resolved = await geocodeLocation(locationQuery);
      setCenter(resolved);
      await loadNearby(resolved);
    } catch (err) {
      setLoading(false);
      setErrorMessage(err.message || 'Could not find that location.');
    }
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setErrorMessage('Geolocation is not supported by your browser.');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const current = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          label: 'Your Current Location',
        };
        setLocationQuery('Current Location');
        setCenter(current);
        await loadNearby(current);
      },
      () => {
        setLoading(false);
        setErrorMessage('Location permission denied. Please search by city or address instead.');
      },
      { timeout: 10000 }
    );
  };

  const filteredPlaces = useMemo(() => {
    if (selectedSpecialty === 'All') return places;
    return places.filter((place) => place.specializations.includes(selectedSpecialty));
  }, [places, selectedSpecialty]);

  return (
    <div>
      <PageHeader
        eyebrow="OpenStreetMap Care Locator"
        title="Find Doctors & Hospitals"
        description="Search any city or neighborhood to discover nearby hospitals and clinics on OpenStreetMap, filter by specialization, and get directions."
        rightSlot={
          <div className="inline-flex items-center gap-2 rounded-2xl border border-[#E6DEC8] bg-white px-4 py-2.5 text-sm shadow-2xs">
            <Stethoscope className="h-4 w-4 text-[#2D6A4F]" />
            <span className="font-semibold text-[#1B4332]">{filteredPlaces.length}</span>
            <span className="text-[#5C7065]">locations shown</span>
          </div>
        }
      />

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        {/* Search by Location + Specialization Filter */}
        <div className="space-y-4 rounded-3xl border border-[#E6DEC8] bg-white p-5 shadow-xs">
          <form onSubmit={handleLocationSearch} className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64786D]" />
              <input
                type="search"
                aria-label="Search by location"
                placeholder="Search by city, area, or address (e.g. Boston, London, Bengaluru)..."
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                className="w-full rounded-xl border border-[#E6DEC8] bg-[#FAF7F2] py-2.5 pl-10 pr-4 text-sm text-[#1B2B22] placeholder-[#8A9A91] focus:border-[#2D6A4F] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit" disabled={loading}>
                Search Location
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleUseMyLocation}
                disabled={loading}
              >
                <LocateFixed className="h-4 w-4" />
                <span className="hidden sm:inline">Use My Location</span>
              </Button>
            </div>
          </form>

          {/* Specialization Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold text-[#5C7065]">Specialization:</span>
            {SPECIALIZATIONS.map((spec) => (
              <button
                key={spec}
                type="button"
                onClick={() => setSelectedSpecialty(spec)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  selectedSpecialty === spec
                    ? 'bg-[#1B4332] text-white'
                    : 'border border-[#E6DEC8] bg-[#FAF7F2] text-[#3F5348] hover:bg-[#F3EDE2]'
                }`}
              >
                {spec}
              </button>
            ))}
          </div>

          {/* Status / Error Feedback */}
          {errorMessage && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {statusMessage && !errorMessage && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6DEC8] bg-[#FAF7F2] px-3.5 py-2 text-xs text-[#4C6156]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#2D6A4F]" />
                {statusMessage}
              </span>
              {usingFallback && (
                <button
                  type="button"
                  onClick={() => loadNearby(center)}
                  className="inline-flex items-center gap-1 font-semibold text-[#2D6A4F] hover:text-[#1B4332] cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retry Live Map Data
                </button>
              )}
            </div>
          )}
        </div>

        {/* Map + Nearby Facilities Split Layout */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Leaflet OpenStreetMap */}
          <div className="lg:sticky lg:top-24 lg:col-span-7 lg:order-2">
            <HospitalMap
              center={center}
              places={filteredPlaces}
              selectedPlaceId={selectedPlaceId}
              onSelectPlace={setSelectedPlaceId}
            />
            <p className="mt-2.5 text-xs text-[#5C7065]">
              Map data &copy; OpenStreetMap contributors. Click any green marker or card to view details and open directions.
            </p>
          </div>

          {/* Nearby Hospitals & Doctors List */}
          <div className="space-y-4 lg:col-span-5 lg:order-1">
            {loading ? (
              <div className="rounded-3xl border border-[#E6DEC8] bg-white p-10 text-center text-sm text-[#4C6156]">
                Searching OpenStreetMap for nearby hospitals and doctors...
              </div>
            ) : filteredPlaces.length > 0 ? (
              filteredPlaces.map((place) => (
                <FacilityCard
                  key={place.id}
                  place={place}
                  origin={center}
                  isSelected={selectedPlaceId === place.id}
                  onFocusMap={setSelectedPlaceId}
                />
              ))
            ) : (
              <div className="rounded-3xl border border-[#E6DEC8] bg-white p-10 text-center">
                <p className="font-display text-lg font-semibold text-[#1B4332]">
                  No facilities tagged as {selectedSpecialty}
                </p>
                <p className="mt-1.5 text-xs text-[#5C7065]">
                  Try selecting &ldquo;All&rdquo; or &ldquo;General Physician&rdquo;, or search another city.
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-4"
                  onClick={() => setSelectedSpecialty('All')}
                >
                  Show All Nearby Locations
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
