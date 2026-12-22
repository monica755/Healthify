import React, { useState } from 'react';
import {
  Clock,
  Dumbbell,
  ExternalLink,
  Globe,
  MapPin,
  Navigation,
  Phone,
  Star,
} from 'lucide-react';
import Button from './Button';
import { buildGoogleMapsDirectionsUrl } from '../utils/gymLocations';

/**
 * Reusable gym card showing photo, ratings, categories, address, contact details,
 * View Location map focus button, and Google Maps Get Directions link.
 */
export default function GymCard({ gym, origin, isSelected, onViewLocation }) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const directionsUrl = buildGoogleMapsDirectionsUrl(origin, gym);

  return (
    <article
      className={`group flex h-full flex-col justify-between overflow-hidden rounded-3xl border transition-all duration-200 ${
        isSelected
          ? 'border-[#2D6A4F] bg-[#EDF8F0]/65 shadow-lg shadow-[#1B4332]/12'
          : 'border-[#E6DEC8] bg-white shadow-xs hover:-translate-y-0.5 hover:border-[#CBE5D1] hover:shadow-md hover:shadow-[#1B4332]/8'
      }`}
    >
      <div className="min-w-0 flex-1">
        {/* Consistent Gym Cover Photo */}
        <div className="relative h-48 w-full overflow-hidden bg-[#F3EDE2]">
          {!imgLoaded && !imgFailed && gym.image && (
            <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-[#F3EDE2] via-[#FAF7F2] to-[#F3EDE2]" />
          )}

          {imgFailed || !gym.image ? (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#EDF8F0] to-[#F3EDE2] text-[#2D6A4F]">
              <Dumbbell className="h-9 w-9 opacity-75" />
              <span className="mt-2 text-xs font-semibold text-[#1B4332]">{gym.gymType}</span>
            </div>
          ) : (
            <img
              src={gym.image}
              alt={gym.name}
              loading="lazy"
              onLoad={() => setImgLoaded(true)}
              onError={() => setImgFailed(true)}
              className={`h-full w-full object-cover transition-all duration-300 group-hover:scale-105 ${
                imgLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent" />

          {/* Rating Badge */}
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-[#1B4332] shadow-xs backdrop-blur-xs">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
            {gym.rating}
            <span className="font-normal text-[#5C7065]">({gym.reviewCount})</span>
          </span>

          {/* Distance Badge */}
          {typeof gym.distanceKm === 'number' && (
            <span className="absolute top-3 right-3 rounded-full bg-[#1B4332]/92 px-2.5 py-1 text-xs font-semibold text-white shadow-xs backdrop-blur-xs">
              {gym.distanceKm} km away
            </span>
          )}

          <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-[#1B4332] backdrop-blur-xs">
            {gym.gymType}
          </span>
        </div>

        {/* Gym Info */}
        <div className="min-w-0 p-5 pb-4">
          <h3 className="font-display text-lg font-semibold leading-snug text-[#1B4332]">
            {gym.name}
          </h3>

          {/* Categories */}
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {gym.categories.map((cat) => (
              <span
                key={cat}
                className="rounded-md border border-[#E6DEC8] bg-[#FAF7F2] px-2 py-0.5 text-[11px] font-medium text-[#2D6A4F]"
              >
                {cat}
              </span>
            ))}
          </div>

          {/* Address, Hours & Contact Details */}
          <div className="mt-3.5 space-y-2 text-xs text-[#4C6156]">
            <p className="flex min-w-0 items-start gap-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2D6A4F]" />
              <span className="break-words">{gym.address}</span>
            </p>

            {gym.phone && (
              <p className="flex min-w-0 items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#2D6A4F]" />
                <a
                  href={`tel:${gym.phone.replace(/[^\d+]/g, '')}`}
                  className="truncate font-medium text-[#1B4332] hover:underline"
                >
                  {gym.phone}
                </a>
              </p>
            )}

            {gym.website && (
              <p className="flex min-w-0 items-center gap-2">
                <Globe className="h-3.5 w-3.5 shrink-0 text-[#2D6A4F]" />
                <a
                  href={gym.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="truncate font-medium text-[#2D6A4F] hover:underline"
                >
                  {gym.website.replace(/^https?:\/\//, '')}
                </a>
              </p>
            )}

            {gym.openingHours && (
              <p className="flex min-w-0 items-start gap-2">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2D6A4F]" />
                <span className="break-words">{gym.openingHours}</span>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Card Actions */}
      <div className="grid grid-cols-2 gap-2.5 border-t border-[#F3EDE2] px-5 py-3.5">
        <Button
          variant={isSelected ? 'primary' : 'outline'}
          size="sm"
          className="h-9.5 w-full whitespace-nowrap px-2.5 sm:px-3.5"
          onClick={() => onViewLocation(gym.id)}
        >
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span>{isSelected ? 'Shown on Map' : 'View Location'}</span>
        </Button>

        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9.5 w-full items-center justify-center gap-1.5 rounded-xl border border-[#E6DEC8] bg-[#F3EDE2] px-2.5 text-xs font-semibold whitespace-nowrap text-[#1B4332] transition-all duration-200 hover:bg-[#E6DEC8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F] focus-visible:ring-offset-2 sm:px-3.5"
        >
          <Navigation className="h-3.5 w-3.5 shrink-0" />
          <span>Get Directions</span>
          <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
        </a>
      </div>
    </article>
  );
}
