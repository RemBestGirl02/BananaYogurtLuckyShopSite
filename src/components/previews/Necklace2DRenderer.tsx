import type { NecklaceSceneSpec } from '../../engine/types';
import { renderKeepsakeInfillSvg } from './keepsakeInfillSvg';

export interface NecklaceRendererProps {
  scene: NecklaceSceneSpec;
  activeZone?: 'pendant' | 'chain' | 'keepsake';
  onSelectZone?: (zone: 'pendant' | 'chain' | 'keepsake') => void;
}

/**
 * Clean 2D SVG necklace renderer driven purely by NecklaceSceneSpec.
 * A future 3D WebGL renderer implements the exact same NecklaceRendererProps contract.
 */
export function Necklace2DRenderer({
  scene,
  activeZone,
  onSelectZone,
}: NecklaceRendererProps) {
  const {
    pendantKey,
    pendantLabel,
    chainLengthLabel,
    keepsakeInfill,
    keepsakeLabel,
    dropY,
  } = scene;

  return (
    <svg
      viewBox="0 0 420 340"
      className="w-full h-full select-none"
      role="img"
      aria-label={`Live necklace preview: ${pendantLabel}, ${chainLengthLabel}, ${keepsakeLabel}`}
    >
      {/* Interactive 925 Sterling Silver Chain Zone */}
      <g
        onClick={() => onSelectZone?.('chain')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectZone?.('chain');
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={`Focus silver chain length (${chainLengthLabel})`}
        className="cursor-pointer focus:outline-none"
      >
        <path
          d={`M 122 44 Q 134 ${dropY - 35} 210 ${dropY} Q 286 ${dropY - 35} 298 44`}
          fill="none"
          stroke={activeZone === 'chain' ? '#D64572' : '#B8BDC2'}
          strokeWidth={activeZone === 'chain' ? '4' : '3.2'}
          strokeDasharray="3 2"
        />
        <circle cx="122" cy="44" r="4" fill="#C4C9CE" stroke="#8C939A" strokeWidth="1.2" />
        <circle cx="298" cy="44" r="4" fill="#C4C9CE" stroke="#8C939A" strokeWidth="1.2" />
        <circle cx="210" cy={dropY} r="5.5" fill="none" stroke="#9FA6AC" strokeWidth="2.2" />
      </g>

      {/* Interactive Pendant Zone */}
      <g
        onClick={() => onSelectZone?.('pendant')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectZone?.('pendant');
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={`Focus pendant silhouette (${pendantLabel})`}
        className="cursor-pointer focus:outline-none"
      >
        {pendantKey === 'minimalist_bar' ? (
          <g>
            <rect
              x="198"
              y={dropY + 4}
              width="24"
              height="58"
              rx="4"
              fill="#D9DDE0"
              stroke={activeZone === 'pendant' ? '#D64572' : '#9EA4AA'}
              strokeWidth={activeZone === 'pendant' ? '2.4' : '1.6'}
            />
            <g transform={`translate(210, ${dropY + 34})`}>
              {keepsakeInfill !== 'none' &&
                renderKeepsakeInfillSvg(keepsakeInfill, 0, 0, 9)}
            </g>
          </g>
        ) : pendantKey === 'teardrop_cabochon' ? (
          <g>
            <path
              d={`M 210 ${dropY + 4} C 232 ${dropY + 34} 234 ${dropY + 62} 210 ${dropY + 62} C 186 ${dropY + 62} 188 ${dropY + 34} 210 ${dropY + 4} Z`}
              fill="#D9DDE0"
              stroke={activeZone === 'pendant' ? '#D64572' : '#9EA4AA'}
              strokeWidth={activeZone === 'pendant' ? '2.4' : '1.6'}
            />
            {renderKeepsakeInfillSvg(keepsakeInfill, 210, dropY + 42, 13)}
          </g>
        ) : pendantKey === 'heart_medallion' ? (
          <g>
            <path
              d={`M 210 ${dropY + 58} C 172 ${dropY + 36} 174 ${dropY + 6} 198 ${dropY + 12} C 206 ${dropY + 14} 210 ${dropY + 22} 210 ${dropY + 22} C 210 ${dropY + 22} 214 ${dropY + 14} 222 ${dropY + 12} C 246 ${dropY + 6} 248 ${dropY + 36} 210 ${dropY + 58} Z`}
              fill="#D9DDE0"
              stroke={activeZone === 'pendant' ? '#D64572' : '#9EA4AA'}
              strokeWidth={activeZone === 'pendant' ? '2.4' : '1.6'}
            />
            {renderKeepsakeInfillSvg(keepsakeInfill, 210, dropY + 33, 12)}
          </g>
        ) : pendantKey === 'botanical_locket' ? (
          <g>
            <ellipse
              cx="210"
              cy={dropY + 34}
              rx="22"
              ry="29"
              fill="#D9DDE0"
              stroke={activeZone === 'pendant' ? '#D64572' : '#9EA4AA'}
              strokeWidth={activeZone === 'pendant' ? '2.4' : '1.8'}
            />
            {renderKeepsakeInfillSvg(keepsakeInfill, 210, dropY + 34, 16)}
          </g>
        ) : (
          <g>
            <circle
              cx="210"
              cy={dropY + 32}
              r="26"
              fill="#D9DDE0"
              stroke={activeZone === 'pendant' ? '#D64572' : '#9EA4AA'}
              strokeWidth={activeZone === 'pendant' ? '2.4' : '1.8'}
            />
            {renderKeepsakeInfillSvg(keepsakeInfill, 210, dropY + 32, 18)}
          </g>
        )}
      </g>

      <text
        x="210"
        y="26"
        textAnchor="middle"
        fill="#7A5C6B"
        fontSize="12.5"
        fontFamily="Nunito, sans-serif"
        fontWeight="600"
      >
        {pendantLabel} · {keepsakeInfill === 'none' ? 'Solid 925 Silver' : keepsakeLabel}
      </text>

      <text
        x="210"
        y="322"
        textAnchor="middle"
        fill="#7A5C6B"
        fontSize="12"
        fontFamily="Nunito, sans-serif"
        fontWeight="600"
      >
        925 Sterling Silver · {chainLengthLabel}
      </text>
    </svg>
  );
}
