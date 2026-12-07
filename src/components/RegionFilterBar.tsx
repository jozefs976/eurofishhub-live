import React from 'react';
import { MapPin, Star } from 'lucide-react';
import { getAllKnownRegions, getRegionsForCountry } from '../data/europeanRegions';

interface RegionFilterBarProps {
  countryCode?: string;
  enabledCountryCodes?: string[];
  regionFilter: string;
  onChangeRegionFilter: (region: string) => void;
  myRegion: string;
  onChangeMyRegion?: (region: string) => void;
  isSr?: boolean;
}

export const RegionFilterBar: React.FC<RegionFilterBarProps> = ({
  countryCode,
  enabledCountryCodes,
  regionFilter,
  onChangeRegionFilter,
  myRegion,
  onChangeMyRegion,
  isSr = true,
}) => {
  const options = React.useMemo(() => {
    if (countryCode && countryCode !== 'ALL') {
      return getRegionsForCountry(countryCode);
    }
    return getAllKnownRegions(enabledCountryCodes && enabledCountryCodes.length > 0 ? enabledCountryCodes : ['RS', 'HR', 'BA', 'ME', 'SI', 'HU']);
  }, [countryCode, enabledCountryCodes]);

  const isMyRegionActive = Boolean(myRegion && regionFilter === myRegion);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-2.5 py-1 min-h-[38px]">
        <MapPin className="h-3.5 w-3.5 text-[#134E3A] shrink-0" aria-hidden="true" />
        <select
          aria-label={isSr ? 'Filter po regionu' : 'Filter by region'}
          value={regionFilter}
          onChange={(e) => onChangeRegionFilter(e.target.value)}
          className="bg-transparent text-xs font-semibold text-[#141E19] focus:outline-none max-w-[190px]"
        >
          <option value="ALL">{isSr ? 'Svi regioni' : 'All regions'}</option>
          {myRegion && !options.includes(myRegion) && (
            <option value={myRegion}>{myRegion}</option>
          )}
          {options.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      {myRegion && (
        <button
          type="button"
          onClick={() => onChangeRegionFilter(isMyRegionActive ? 'ALL' : myRegion)}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors whitespace-nowrap ${
            isMyRegionActive
              ? 'border-[#134E3A] bg-[#134E3A] text-white'
              : 'border-[#134E3A]/35 bg-[#EEF2EC] text-[#134E3A] hover:bg-[#E1E9DF]'
          }`}
        >
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          {isSr ? `Moj region: ${myRegion}` : `My region: ${myRegion}`}
        </button>
      )}

      {onChangeMyRegion && regionFilter !== 'ALL' && regionFilter !== myRegion && (
        <button
          type="button"
          onClick={() => onChangeMyRegion(regionFilter)}
          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-[11px] font-semibold text-[#134E3A] hover:bg-[#EEF2EC] whitespace-nowrap"
        >
          <Star className="h-3 w-3" aria-hidden="true" />
          {isSr ? 'Sačuvaj kao moj region' : 'Set as my region'}
        </button>
      )}
    </div>
  );
};
