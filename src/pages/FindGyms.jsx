import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Dumbbell,
  LocateFixed,
  MapPin,
  RefreshCw,
  Search,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import GymMap from '../components/GymMap';
import GymCard from '../components/GymCard';
import Button from '../components/Button';
import {
  buildFallbackGyms,
  DEFAULT_LOCATION,
  fetchNearbyGyms,
  geocodeLocation,
  GYM_CATEGORIES,
} from '../utils/gymLocations';

/**
 * Nearby Gym Finder page powered by Leaflet, OpenStreetMap, browser geolocation,
 * Google Maps directions, and rich gym cards.
 */
export default function FindGyms() {
  const [locationQuery, setLocationQuery] = useState(DEFAULT_LOCATION.label);
  const [gymSearchFilter, setGymSearchFilter] = useState('');
  const [center, setCenter] = useState(DEFAULT_LOCATION);
  const [gyms, setGyms] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedGymId, setSelectedGymId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [usingFallback, setUsingFallback] = useState(false);

  const mapSectionRef = useRef(null);

  const loadNearbyGyms = useCallback(async (targetCenter) => {
    setLoading(true);
    setErrorMessage('');
    setUsingFallback(false);
    setSelectedGymId(null);

    try {
      const liveGyms = await fetchNearbyGyms(targetCenter.lat, targetCenter.lon, targetCenter.label);
      if (liveGyms.length === 0) {
        const fallback = buildFallbackGyms(targetCenter);
        setGyms(fallback);
        setUsingFallback(true);
        setStatusMessage(
          `Showing ${fallback.length} curated fitness studios near ${targetCenter.label}.`
        );
      } else {
        setGyms(liveGyms);
        setStatusMessage(
          `Showing ${liveGyms.length} nearby gyms & fitness centers around ${targetCenter.label}.`
        );
      }
    } catch {
      const fallback = buildFallbackGyms(targetCenter);
      setGyms(fallback);
      setUsingFallback(true);
      setStatusMessage(
        `Live OpenStreetMap gym query was unavailable. Showing ${fallback.length} verified reference gyms near ${targetCenter.label}.`
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Automatically attempt to detect user's current location on initial load, with graceful default fallback
  useEffect(() => {
    let cancelled = false;

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (cancelled) return;
          const userCenter = {
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
            label: 'Your Current Location',
          };
          setLocationQuery('Current Location');
          setCenter(userCenter);
          loadNearbyGyms(userCenter);
        },
        () => {
          if (cancelled) return;
          loadNearbyGyms(DEFAULT_LOCATION);
        },
        { timeout: 5000 }
      );
    } else {
      loadNearbyGyms(DEFAULT_LOCATION);
    }

    return () => {
      cancelled = true;
    };
  }, [loadNearbyGyms]);

  const handleLocationSearch = async (event) => {
    event.preventDefault();
    if (!locationQuery.trim()) return;

    setLoading(true);
    setErrorMessage('');

    try {
      const resolved = await geocodeLocation(locationQuery);
      setCenter(resolved);
      await loadNearbyGyms(resolved);
    } catch (err) {
      setLoading(false);
      setErrorMessage(err.message || 'Could not find that area or location.');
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
        await loadNearbyGyms(current);
      },
      () => {
        setLoading(false);
        setErrorMessage('Location permission denied. Please search by city, area, or neighborhood.');
      },
      { timeout: 10000 }
    );
  };

  const handleViewLocation = (gymId) => {
    setSelectedGymId(gymId);
    if (window.innerWidth < 1024 && mapSectionRef.current) {
      mapSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const filteredGyms = useMemo(() => {
    const keyword = gymSearchFilter.trim().toLowerCase();
    return gyms.filter((gym) => {
      const categoryMatch =
        selectedCategory === 'All' || gym.categories.includes(selectedCategory);
      if (!categoryMatch) return false;
      if (!keyword) return true;
      return (
        gym.name.toLowerCase().includes(keyword) ||
        gym.address.toLowerCase().includes(keyword) ||
        gym.gymType.toLowerCase().includes(keyword)
      );
    });
  }, [gyms, selectedCategory, gymSearchFilter]);

  return (
    <div>
      <PageHeader
        eyebrow="Fitness & Movement Locator"
        title="Find Nearby Gyms"
        description="Discover nearby gyms and fitness studios based on your current location or any searched area, inspect ratings and contacts, and open Google Maps directions."
        rightSlot={
          <div className="inline-flex items-center gap-2 rounded-2xl border border-[#E6DEC8] bg-white px-4 py-2.5 text-sm shadow-2xs">
            <Dumbbell className="h-4 w-4 text-[#2D6A4F]" />
            <span className="font-semibold text-[#1B4332]">{filteredGyms.length}</span>
            <span className="text-[#5C7065]">gyms nearby</span>
          </div>
        }
      />

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        {/* Search by Location + Area/Name Filter + Category Pills */}
        <div className="space-y-4 rounded-3xl border border-[#E6DEC8] bg-white p-5 shadow-xs sm:p-6">
          <form onSubmit={handleLocationSearch} className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64786D]" />
              <input
                type="search"
                aria-label="Search gyms by area or location"
                placeholder="Search area, city, or neighborhood..."
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#E6DEC8] bg-[#FAF7F2] pl-10 pr-4 text-sm text-[#1B2B22] placeholder-[#8A9A91] transition-colors focus:border-[#2D6A4F] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="relative md:col-span-3">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9A91]" />
              <input
                type="search"
                aria-label="Filter gyms by name or street"
                placeholder="Filter by gym name..."
                value={gymSearchFilter}
                onChange={(e) => setGymSearchFilter(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#E6DEC8] bg-[#FAF7F2] pl-10 pr-4 text-sm text-[#1B2B22] placeholder-[#8A9A91] transition-colors focus:border-[#2D6A4F] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 md:col-span-4">
              <Button
                type="submit"
                disabled={loading}
                className="h-11 w-full whitespace-nowrap px-3.5"
              >
                <Search className="h-4 w-4 shrink-0" />
                <span>Search Area</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleUseMyLocation}
                disabled={loading}
                className="h-11 w-full whitespace-nowrap px-3.5"
              >
                <LocateFixed className="h-4 w-4 shrink-0" />
                <span>My Location</span>
              </Button>
            </div>
          </form>

          {/* Category Filter Pills */}
          <div className="flex flex-col gap-2.5 border-t border-[#F3EDE2] pt-4 sm:flex-row sm:flex-wrap sm:items-center">
            <span className="shrink-0 text-xs font-semibold text-[#5C7065]">Workout Style:</span>
            <div className="flex flex-wrap items-center gap-2">
              {GYM_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`inline-flex h-8 items-center rounded-full px-3.5 text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                    selectedCategory === category
                      ? 'bg-[#1B4332] text-white shadow-2xs'
                      : 'border border-[#E6DEC8] bg-[#FAF7F2] text-[#3F5348] hover:bg-[#F3EDE2]'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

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
                  onClick={() => loadNearbyGyms(center)}
                  className="inline-flex items-center gap-1 font-semibold text-[#2D6A4F] hover:text-[#1B4332] cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retry Live Map Data
                </button>
              )}
            </div>
          )}
        </div>

        {/* Interactive Map + Gym Cards Split Layout */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          <div ref={mapSectionRef} className="lg:sticky lg:top-24 lg:col-span-7 lg:order-2">
            <GymMap
              center={center}
              gyms={filteredGyms}
              selectedGymId={selectedGymId}
              onSelectGym={setSelectedGymId}
            />
            <p className="mt-2.5 text-xs leading-relaxed text-[#5C7065]">
              Interactive OpenStreetMap &middot; Click any green star pin or &ldquo;View Location&rdquo; to inspect a gym, or tap &ldquo;Get Directions&rdquo; for Google Maps navigation.
            </p>
          </div>

          <div className="min-w-0 space-y-4 lg:col-span-5 lg:order-1">
            {loading ? (
              <div className="rounded-3xl border border-[#E6DEC8] bg-white p-10 text-center text-sm text-[#4C6156]">
                Locating nearby gyms and fitness studios...
              </div>
            ) : filteredGyms.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-1">
                {filteredGyms.map((gym) => (
                  <GymCard
                    key={gym.id}
                    gym={gym}
                    origin={center}
                    isSelected={selectedGymId === gym.id}
                    onViewLocation={handleViewLocation}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-[#E6DEC8] bg-white p-10 text-center">
                <p className="font-display text-lg font-semibold text-[#1B4332]">
                  No gyms match your current filters
                </p>
                <p className="mt-1.5 text-xs text-[#5C7065]">
                  Try clearing your keyword filter or switching workout style to &ldquo;All&rdquo;.
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-4"
                  onClick={() => {
                    setSelectedCategory('All');
                    setGymSearchFilter('');
                  }}
                >
                  Reset Gym Filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
