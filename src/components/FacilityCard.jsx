import React from 'react';
import { Building2, Clock, ExternalLink, MapPin, Navigation } from 'lucide-react';
import Button from './Button';
import { buildDirectionsUrl } from '../utils/osmLocations';

/**
 * Displays a real hospital, clinic, or doctor location from OpenStreetMap
 * without inventing contact details.
 */
export default function FacilityCard({ place, origin, isSelected, onFocusMap }) {
  const directionsUrl = buildDirectionsUrl(origin, place);

  return (
    <article
      className={`flex flex-col justify-between rounded-2xl border p-5 transition-all duration-200 ${
        isSelected
          ? 'border-[#2D6A4F] bg-[#EDF8F0]/65 shadow-md shadow-[#1B4332]/10'
          : 'border-[#E6DEC8] bg-white shadow-xs hover:border-[#CBE5D1] hover:shadow-md hover:shadow-[#1B4332]/6'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1B4332] text-[#D8F3DC]">
              <Building2 className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-base font-semibold leading-snug text-[#1B4332]">
                {place.name}
              </h3>
              <p className="mt-0.5 text-xs font-semibold text-[#2D6A4F]">{place.facilityType}</p>
            </div>
          </div>

          {typeof place.distanceKm === 'number' && (
            <span className="shrink-0 rounded-full bg-[#F3EDE2] px-2.5 py-1 text-xs font-semibold text-[#1B4332]">
              {place.distanceKm} km
            </span>
          )}
        </div>

        {/* Specializations */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {place.specializations.map((spec) => (
            <span
              key={spec}
              className="rounded-md border border-[#E6DEC8] bg-[#FAF7F2] px-2 py-0.5 text-[11px] font-medium text-[#2D6A4F]"
            >
              {spec}
            </span>
          ))}
        </div>

        {/* Real address / hours if present in OpenStreetMap */}
        <div className="mt-3.5 space-y-1.5 text-xs text-[#4C6156]">
          <p className="flex items-start gap-1.5">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2D6A4F]" />
            <span>
              {place.address ||
                `Coordinates: ${place.lat.toFixed(4)}, ${place.lon.toFixed(4)}`}
            </span>
          </p>

          {place.openingHours && (
            <p className="flex items-start gap-1.5">
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2D6A4F]" />
              <span>Hours: {place.openingHours}</span>
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 flex gap-2 border-t border-[#F3EDE2] pt-3.5">
        <Button
          variant={isSelected ? 'primary' : 'outline'}
          size="sm"
          className="flex-1"
          onClick={() => onFocusMap(place.id)}
        >
          <MapPin className="h-3.5 w-3.5" />
          {isSelected ? 'Shown on Map' : 'View on Map'}
        </Button>

        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#F3EDE2] px-3.5 py-2 text-xs font-semibold text-[#1B4332] transition hover:bg-[#E6DEC8]"
        >
          <Navigation className="h-3.5 w-3.5" />
          Get Directions
          <ExternalLink className="h-3 w-3 opacity-70" />
        </a>
      </div>
    </article>
  );
}
