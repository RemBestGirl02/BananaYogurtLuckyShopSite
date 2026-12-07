/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import { buildProductPreviewScene } from '../../engine/previewScene';
import type { PreviewRendererMode } from '../../engine/types';
import type {
  BeadCatalogRecord,
  PerfumeConfig,
  PetChokerConfig,
  ProductConfiguration,
  ProductOptionRecord,
} from '../../shared/types';
import { createDefaultPetChokerBeadKeys } from '../../data/defaultConfigs';
import { Bracelet2DRenderer } from './Bracelet2DRenderer';
import { Necklace2DRenderer } from './Necklace2DRenderer';
import { Perfume3DViewer } from './Perfume3DViewer';
import { PhoneBeads2DRenderer } from './PhoneBeads2DRenderer';
import { Ring2DRenderer } from './Ring2DRenderer';

interface ProductLivePreviewProps {
  config: ProductConfiguration;
  options: ProductOptionRecord[];
  beads: BeadCatalogRecord[];
  activeBeadSlot?: number;
  onSelectBeadSlot?: (index: number) => void;
  activeNecklaceZone?: 'pendant' | 'chain' | 'keepsake';
  onSelectNecklaceZone?: (zone: 'pendant' | 'chain' | 'keepsake') => void;
  rendererMode?: PreviewRendererMode;
}

function getOptionColor(
  options: ProductOptionRecord[],
  productSlug: string,
  groupKey: string,
  optionKey: string,
  fallback: string
): string {
  const found = options.find(
    (o) =>
      o.productSlug === productSlug &&
      o.groupKey === groupKey &&
      o.optionKey === optionKey
  );
  return found?.colorHex || fallback;
}

function getOptionLabel(
  options: ProductOptionRecord[],
  productSlug: string,
  groupKey: string,
  optionKey: string,
  fallback: string
): string {
  const found = options.find(
    (o) =>
      o.productSlug === productSlug &&
      o.groupKey === groupKey &&
      o.optionKey === optionKey
  );
  return found?.label || fallback;
}

const PALETTE_SWATCHES: Record<string, string[]> = {
  earth_jasper: ['#3F8A85', '#A97843', '#6E856B', '#D5C3A5', '#5C4438'],
  freshwater_pearl: ['#F6F1E7', '#EFE6D5', '#C8A355', '#F6F1E7', '#E8DFCE'],
  jade_amber: ['#7B9677', '#D39C4E', '#A7BBA1', '#E5C689', '#678063'],
  rose_quartz: ['#E2B2B5', '#F1E8E4', '#CFA0A4', '#F5EFEA', '#B98C90'],
};

function Perfume2DPreview({
  config,
  options,
}: {
  config: PerfumeConfig;
  options: ProductOptionRecord[];
}) {
  const bottleColor = '#F4F1EC';
  const liquidColor = getOptionColor(options, 'perfume', 'liquid_color', config.liquidColor, '#EAD9B0');
  const liquidLabel = getOptionLabel(options, 'perfume', 'liquid_color', config.liquidColor, 'Pale Champagne');
  const sizeLabel = getOptionLabel(options, 'perfume', 'bottle_size', config.bottleSize, '30 ml');
  const sizeShort = config.bottleSize.toUpperCase();
  const scale = config.bottleSize === '15ml' ? 0.86 : config.bottleSize === '50ml' ? 1.08 : 0.97;
  const displayName = (config.customBottleName || '').trim() || 'YOUR NAME';

  return (
    <svg viewBox="0 0 420 340" className="w-full h-full" role="img" aria-label={`Live perfume preview for ${displayName}`}>
      <defs>
        <linearGradient id="pastelBase" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#FFEFF4" />
          <stop offset="100%" stopColor="#F8DCE5" />
        </linearGradient>
        <linearGradient id="glassShine" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.58" />
          <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.14" />
          <stop offset="80%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.44" />
        </linearGradient>
      </defs>

      <circle cx="88" cy="112" r="3" fill="#F0C05A" opacity="0.6" />
      <circle cx="332" cy="96" r="2.5" fill="#D64572" opacity="0.45" />
      <circle cx="344" cy="212" r="3.2" fill="#F0C05A" opacity="0.55" />

      <rect x="108" y="274" width="204" height="22" rx="11" fill="url(#pastelBase)" stroke="#E8B8C8" strokeWidth="1.5" />
      <ellipse cx="210" cy="274" rx="56" ry="7" fill="#E7C0CE" opacity="0.5" />

      <g transform={`translate(210, 272) scale(${scale}) translate(-210, -272)`}>
        <rect x="180" y="54" width="60" height="24" rx="10" fill="#FFF2F6" stroke="#DFB2C2" strokeWidth="1.5" />
        <rect x="192" y="78" width="36" height="18" rx="4" fill="#F0C05A" stroke="#C6912C" strokeWidth="1.2" />
        <rect x="196" y="96" width="28" height="12" fill={bottleColor} stroke="#D5BAC4" strokeWidth="1.2" />

        <path
          d="M 152 132 Q 152 108 184 108 L 236 108 Q 268 108 268 132 L 268 258 Q 268 272 252 272 L 168 272 Q 152 272 152 258 Z"
          fill={bottleColor}
          fillOpacity="0.74"
          stroke="#C7A6B2"
          strokeWidth="2"
        />

        <path
          d="M 160 154 L 260 154 L 260 254 Q 260 264 248 264 L 172 264 Q 160 264 160 254 Z"
          fill={liquidColor}
          fillOpacity="0.9"
        />
        <ellipse cx="210" cy="154" rx="50" ry="5" fill="#FFFFFF" fillOpacity="0.34" />

        <path
          d="M 156 134 Q 156 112 184 112 L 236 112 Q 264 112 264 134 L 264 256 Q 264 268 250 268 L 170 268 Q 156 268 156 256 Z"
          fill="url(#glassShine)"
          pointerEvents="none"
        />

        <g>
          <rect x="166" y="168" width="88" height="72" rx="8" fill="#FFFDFB" stroke="#E58AA6" strokeWidth="1.3" />
          <rect x="170" y="172" width="80" height="64" rx="6" fill="none" stroke="#D64572" strokeOpacity="0.35" strokeDasharray="3 2" strokeWidth="0.9" />
          <g textAnchor="middle">
            <text x="210" y="187" fill="#7A5C6B" fontSize="6.1" fontFamily="Nunito, sans-serif" fontWeight="700" letterSpacing="1.1">
              BANANA YOGURT BOUTIQUE
            </text>
            <text x="210" y="206" fill="#3E2733" fontSize="13.5" fontFamily="Fraunces, serif" fontWeight="700">
              {displayName.slice(0, 20)}
            </text>
            <text x="210" y="221" fill="#D64572" fontSize="7.1" fontFamily="Nunito, sans-serif" fontWeight="700">
              1-OF-1 BESPOKE BLEND
            </text>
            <text x="210" y="232" fill="#7A5C6B" fontSize="6.3" fontFamily="JetBrains Mono, monospace">
              CUSTOM STICKER · {sizeShort}
            </text>
          </g>
        </g>
      </g>

      <text x="210" y="324" textAnchor="middle" fill="#7A5C6B" fontSize="11" fontFamily="Nunito, sans-serif" fontWeight="600">
        {sizeLabel} · {liquidLabel} · 1-of-1 Custom Sticker
      </text>
    </svg>
  );
}

function PetChokerPreview({
  config,
  options,
  beads,
}: {
  config: PetChokerConfig;
  options: ProductOptionRecord[];
  beads: BeadCatalogRecord[];
}) {
  const leatherColor = getOptionColor(options, 'pet_choker', 'leather_color', config.leatherColor, '#9F6438');
  const palette = PALETTE_SWATCHES[config.beadPalette] || PALETTE_SWATCHES.earth_jasper;
  const isLooseStrand = config.designStyle === 'full_collar_loose_strand';
  const hasMatchingBracelet = config.matchingBracelet === 'matching_bracelet';

  const resolvedBeads = useMemo(() => {
    const rawKeys = Array.isArray(config.beadKeys) && config.beadKeys.length > 0
      ? config.beadKeys
      : createDefaultPetChokerBeadKeys(beads, config.collarSize, config.beadPalette);
    return rawKeys.map((k) => beads.find((b) => b.beadKey === k)).filter(Boolean) as BeadCatalogRecord[];
  }, [config.beadKeys, config.collarSize, config.beadPalette, beads]);

  const halfBeadCoords = useMemo(() => {
    const pts: Array<{ x: number; y: number; color: string; radius: number }> = [];
    const cx = 210;
    const cy = 152;
    const rx = 104;
    const ry = 76;
    const count = Math.max(1, resolvedBeads.length);
    for (let i = 0; i < count; i += 1) {
      const angle = -Math.PI * 0.5 + (i / Math.max(1, count - 1)) * Math.PI;
      const bRec = resolvedBeads[i % resolvedBeads.length];
      const radius = bRec ? Math.max(6, Math.min(10, bRec.sizeMm * 0.9)) : 9;
      pts.push({
        x: cx + rx * Math.cos(angle),
        y: cy + ry * Math.sin(angle),
        color: bRec?.colorHex || palette[i % palette.length],
        radius,
      });
    }
    return pts;
  }, [resolvedBeads, palette]);

  const drapedBeadCoords = useMemo(() => {
    const pts: Array<{ x: number; y: number; color: string; radius: number }> = [];
    const count = Math.max(1, resolvedBeads.length);
    for (let i = 0; i < count; i += 1) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const x = 114 + t * 192;
      const sag = Math.sin(t * Math.PI) * 52;
      const y = 186 + sag;
      const bRec = resolvedBeads[i % resolvedBeads.length];
      const radius = bRec ? Math.max(6, Math.min(9, bRec.sizeMm * 0.85)) : 8;
      pts.push({
        x,
        y,
        color: bRec?.colorHex || palette[i % palette.length],
        radius,
      });
    }
    return pts;
  }, [resolvedBeads, palette]);

  return (
    <svg viewBox="0 0 420 340" className="w-full h-full" role="img" aria-label="Live pet choker collar preview">
      <rect x="42" y="42" width="336" height="248" rx="22" fill="#FFF9F2" stroke="#F4D5DF" strokeWidth="1.5" />

      {!isLooseStrand ? (
        <g>
          <path
            d="M 210 76 A 104 76 0 0 0 106 152 A 104 76 0 0 0 210 228"
            fill="none"
            stroke={leatherColor}
            strokeWidth="16"
            strokeLinecap="round"
          />
          <path
            d="M 210 76 A 104 76 0 0 0 106 152 A 104 76 0 0 0 210 228"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.28"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <path
            d="M 210 76 A 104 76 0 0 1 314 152 A 104 76 0 0 1 210 228"
            fill="none"
            stroke="#D7B48A"
            strokeWidth="2.5"
          />
          {halfBeadCoords.map((pt, i) => (
            <g key={i}>
              <circle cx={pt.x} cy={pt.y} r={pt.radius} fill={pt.color} stroke="#3E2733" strokeOpacity="0.2" strokeWidth="1" />
              <circle cx={pt.x - pt.radius * 0.3} cy={pt.y - pt.radius * 0.3} r={pt.radius * 0.25} fill="#FFFFFF" fillOpacity="0.58" />
            </g>
          ))}
          <circle cx="210" cy="76" r="8" fill="#F0C05A" stroke="#C6912C" strokeWidth="1.5" />
          <circle cx="210" cy="228" r="9" fill="#F0C05A" stroke="#C6912C" strokeWidth="1.5" />
          <circle cx="222" cy="244" r="9" fill="#FFF4D4" stroke="#D98A1A" strokeWidth="1.2" />
          <text x="222" y="246.5" textAnchor="middle" fontSize="6" fill="#6E4409" fontFamily="Nunito, sans-serif" fontWeight="700">
            BYL
          </text>
        </g>
      ) : (
        <g>
          <ellipse cx="210" cy="146" rx="104" ry="72" fill="none" stroke={leatherColor} strokeWidth="15" />
          <ellipse
            cx="210"
            cy="146"
            rx="104"
            ry="72"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.25"
            strokeWidth="1.3"
            strokeDasharray="4 4"
          />
          <circle cx="114" cy="186" r="8" fill="#F0C05A" stroke="#C6912C" strokeWidth="1.8" />
          <circle cx="306" cy="186" r="8" fill="#F0C05A" stroke="#C6912C" strokeWidth="1.8" />
          <path d="M 114 186 Q 210 290 306 186" fill="none" stroke="#D7B48A" strokeWidth="2" />
          {drapedBeadCoords.map((pt, i) => (
            <g key={i}>
              <circle cx={pt.x} cy={pt.y} r={pt.radius} fill={pt.color} stroke="#3E2733" strokeOpacity="0.2" strokeWidth="1" />
              <circle cx={pt.x - pt.radius * 0.3} cy={pt.y - pt.radius * 0.3} r={pt.radius * 0.25} fill="#FFFFFF" fillOpacity="0.58" />
            </g>
          ))}
        </g>
      )}

      {hasMatchingBracelet && (
        <g transform="translate(274, 212)">
          <circle cx="48" cy="40" r="30" fill="none" stroke={leatherColor} strokeWidth="6" strokeDasharray="94 96" />
          <circle cx="48" cy="40" r="30" fill="none" stroke="#D7B48A" strokeWidth="1.5" />
          {Array.from({ length: 7 }, (_, i) => {
            const ang = -Math.PI * 0.4 + (i / 6) * Math.PI * 0.9;
            const bx = 48 + 30 * Math.cos(ang);
            const by = 40 + 30 * Math.sin(ang);
            return (
              <circle
                key={i}
                cx={bx}
                cy={by}
                r="5.5"
                fill={palette[i % palette.length]}
                stroke="#3E2733"
                strokeOpacity="0.2"
              />
            );
          })}
          <text x="48" y="84" textAnchor="middle" fontSize="8.5" fill="#7A5C6B" fontFamily="Nunito, sans-serif" fontWeight="600">
            + Matching Bracelet
          </text>
        </g>
      )}

      <text x="210" y="322" textAnchor="middle" fill="#7A5C6B" fontSize="11" fontFamily="Nunito, sans-serif" fontWeight="600">
        {isLooseStrand ? 'Full Circular Leather + Draped Bead Strand' : 'Half-Leather, Half-Bead Construction'}
      </text>
    </svg>
  );
}

export function ProductLivePreview({
  config,
  options,
  beads,
  activeBeadSlot,
  onSelectBeadSlot,
  activeNecklaceZone,
  onSelectNecklaceZone,
  rendererMode = '3d',
}: ProductLivePreviewProps) {
  const [subMode, setSubMode] = useState<'3d' | '2d'>('3d');

  const sceneSpec = useMemo(
    () => buildProductPreviewScene({ config, options, beads }),
    [config, options, beads]
  );

  return (
    <div className="space-y-2">
      {config.kind === 'perfume' && (
        <div className="flex items-center justify-end gap-1 px-1">
          <div className="inline-flex items-center gap-1 p-1 bg-[#FFF0F4] rounded-full border-2 border-[#F4D5DF]">
            <button
              type="button"
              onClick={() => setSubMode('3d')}
              className={`px-2.5 py-0.5 text-[11px] font-bold rounded-full transition-colors cursor-pointer ${
                subMode === '3d' ? 'bg-[#D64572] text-white shadow-xs' : 'text-[#7A5C6B] hover:text-[#3E2733]'
              }`}
            >
              3D Interactive
            </button>
            <button
              type="button"
              onClick={() => setSubMode('2d')}
              className={`px-2.5 py-0.5 text-[11px] font-bold rounded-full transition-colors cursor-pointer ${
                subMode === '2d' ? 'bg-[#D64572] text-white shadow-xs' : 'text-[#7A5C6B] hover:text-[#3E2733]'
              }`}
            >
              2D SVG
            </button>
          </div>
        </div>
      )}

      {config.kind === 'perfume' && subMode === '3d' ? (
        <Perfume3DViewer config={config} options={options} />
      ) : (
        <div
          data-testid="live-product-preview"
          data-renderer-mode={rendererMode}
          className="w-full aspect-[4/3] bg-[#FFF5F8] border-2 border-[#F4D5DF] rounded-3xl overflow-hidden flex items-center justify-center p-3 shadow-xs"
        >
          {config.kind === 'perfume' && <Perfume2DPreview config={config} options={options} />}
          {config.kind === 'pet_choker' && <PetChokerPreview config={config} options={options} beads={beads} />}
          {sceneSpec.kind === 'phone_beads' && (
            <PhoneBeads2DRenderer
              scene={sceneSpec}
              activeBeadSlot={activeBeadSlot}
              onSelectBeadSlot={onSelectBeadSlot}
            />
          )}
          {sceneSpec.kind === 'bracelet' && (
            <Bracelet2DRenderer
              scene={sceneSpec}
              activeBeadSlot={activeBeadSlot}
              onSelectBeadSlot={onSelectBeadSlot}
            />
          )}
          {sceneSpec.kind === 'necklace' && (
            <Necklace2DRenderer
              scene={sceneSpec}
              activeZone={activeNecklaceZone}
              onSelectZone={onSelectNecklaceZone}
            />
          )}
          {sceneSpec.kind === 'ring' && (
            <Ring2DRenderer
              scene={sceneSpec}
              activeBeadSlot={activeBeadSlot}
              onSelectBeadSlot={onSelectBeadSlot}
            />
          )}
        </div>
      )}
    </div>
  );
}
