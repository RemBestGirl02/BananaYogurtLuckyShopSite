import type { BraceletSceneSpec } from '../../engine/types';
import { renderKeepsakeInfillSvg } from './keepsakeInfillSvg';

export interface BraceletRendererProps {
  scene: BraceletSceneSpec;
  activeBeadSlot?: number;
  onSelectBeadSlot?: (index: number) => void;
}

/**
 * Clean 2D SVG bracelet renderer driven purely by BraceletSceneSpec.
 * Future 3D renderers implement the exact same BraceletRendererProps boundary.
 */
export function Bracelet2DRenderer({
  scene,
  activeBeadSlot,
  onSelectBeadSlot,
}: BraceletRendererProps) {
  const {
    designStyle,
    fitLabel,
    fixedCordLengthMm,
    usedCordLengthMm,
    maxBeadCount,
    keepsakeInfill,
    pendantKey,
    pendantLabel,
    cordGeometry,
    nodes,
  } = scene;

  const isPendantChain = designStyle === 'pendant_between_chains';

  return (
    <svg
      viewBox="0 0 420 340"
      className="w-full h-full select-none"
      role="img"
      aria-label={
        isPendantChain
          ? `Live pendant bracelet preview: ${pendantLabel}, ${fitLabel}`
          : `Live beaded bracelet preview with ${nodes.length} beads (${usedCordLengthMm} of ${fixedCordLengthMm} mm)`
      }
    >
      {!isPendantChain ? (
        <g>
          {/* Wrist cord loop & bottom clasp */}
          <circle
            cx={cordGeometry.cx}
            cy={cordGeometry.cy}
            r={cordGeometry.rx}
            fill="none"
            stroke="#DFC4CE"
            strokeWidth="2.8"
            strokeDasharray="3 2"
          />
          <circle
            cx={cordGeometry.cx}
            cy={cordGeometry.cy + cordGeometry.ry + 4}
            r="7"
            fill="#F0C05A"
            stroke="#C6912C"
            strokeWidth="1.4"
          />

          {nodes.length === 0 && (
            <g>
              <text
                x="210"
                y="154"
                textAnchor="middle"
                fill="#3E2733"
                fontSize="12"
                fontFamily="Nunito, sans-serif"
                fontWeight="700"
              >
                Empty {fitLabel} strand ({fixedCordLengthMm} mm)
              </text>
              <text
                x="210"
                y="172"
                textAnchor="middle"
                fill="#7A5C6B"
                fontSize="10.5"
                fontFamily="Nunito, sans-serif"
              >
                Click any bead in the library to start adding
              </text>
            </g>
          )}

          {nodes.map((node) => {
            const isActive = activeBeadSlot === node.index;
            const { x, y } = node.position;
            const r = node.radius;
            const isKeepsake = Boolean(node.requiresMaterial);

            return (
              <g
                key={`${node.index}-${node.beadKey}`}
                onClick={() => onSelectBeadSlot?.(node.index)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectBeadSlot?.(node.index);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Select bracelet bead #${node.index + 1}: ${node.name} (${node.sizeMm}mm)`}
                className="cursor-pointer focus:outline-none"
              >
                {isActive && (
                  <circle
                    cx={x}
                    cy={y}
                    r={r + 4.5}
                    fill="none"
                    stroke="#D64572"
                    strokeWidth="2.2"
                    strokeDasharray="3 2"
                  />
                )}

                {node.requiresMaterial === 'Pet Fur' ? (
                  renderKeepsakeInfillSvg('pet_fur', x, y, r)
                ) : node.requiresMaterial === 'Confetti' ? (
                  renderKeepsakeInfillSvg('confetti', x, y, r)
                ) : (
                  <g>
                    <circle
                      cx={x}
                      cy={y}
                      r={r}
                      fill={node.colorHex}
                      stroke={!node.enabled ? '#C53057' : '#3E2733'}
                      strokeOpacity={!node.enabled ? 0.95 : isActive ? 0.85 : 0.24}
                      strokeWidth={!node.enabled ? 2 : isActive ? 1.8 : 1.1}
                    />
                    {node.secondaryHex && (
                      <path
                        d={`M ${x} ${y - r + 1.5} A ${r - 1.5} ${r - 1.5} 0 0 1 ${x} ${y + r - 1.5} Z`}
                        fill={node.secondaryHex}
                        fillOpacity="0.45"
                      />
                    )}
                    <circle
                      cx={x - r * 0.28}
                      cy={y - r * 0.28}
                      r={r * 0.25}
                      fill="#FFFFFF"
                      fillOpacity={node.materialFinish === 'pearl' ? '0.82' : '0.56'}
                    />
                  </g>
                )}

                {isKeepsake && (
                  <circle
                    cx={x + r * 0.72}
                    cy={y - r * 0.72}
                    r="3.2"
                    fill="#D98A1A"
                    stroke="#FFF9F0"
                    strokeWidth="1"
                  />
                )}
              </g>
            );
          })}

          {keepsakeInfill !== 'none' && (
            <g transform="translate(210, 266)">
              {renderKeepsakeInfillSvg(keepsakeInfill, 0, 12, 9)}
            </g>
          )}
        </g>
      ) : (
        <g>
          {/* Left & Right Chain Sections connected to Center Pendant */}
          <path
            d="M 86 164 Q 110 86 210 86 Q 310 86 334 164"
            fill="none"
            stroke="#AEB4BA"
            strokeWidth="4"
            strokeDasharray="5 3"
          />
          <path
            d="M 86 164 Q 108 232 184 234"
            fill="none"
            stroke="#AEB4BA"
            strokeWidth="4.5"
            strokeDasharray="5 3"
          />
          <path
            d="M 334 164 Q 312 232 236 234"
            fill="none"
            stroke="#AEB4BA"
            strokeWidth="4.5"
            strokeDasharray="5 3"
          />
          {/* Clasp at top */}
          <circle cx="210" cy="86" r="7" fill="#C4C9CE" stroke="#858B91" strokeWidth="1.5" />
          {/* Link rings */}
          <circle cx="182" cy="234" r="5" fill="none" stroke="#858B91" strokeWidth="2" />
          <circle cx="238" cy="234" r="5" fill="none" stroke="#858B91" strokeWidth="2" />
          {/* Center Pendant */}
          {pendantKey === 'heart_charm' ? (
            <g>
              <path
                d="M 210 256 C 178 238 180 212 199 216 C 206 218 210 225 210 225 C 210 225 214 218 221 216 C 240 212 242 238 210 256 Z"
                fill="#D9DDE0"
                stroke="#9EA4AA"
                strokeWidth="1.6"
              />
              {renderKeepsakeInfillSvg(keepsakeInfill, 210, 234, 10)}
            </g>
          ) : pendantKey === 'botanical_disc' ? (
            <g>
              <circle cx="210" cy="234" r="22" fill="#D9DDE0" stroke="#9EA4AA" strokeWidth="1.8" />
              {renderKeepsakeInfillSvg(keepsakeInfill, 210, 234, 15)}
            </g>
          ) : (
            <g>
              <ellipse
                cx="210"
                cy="234"
                rx="25"
                ry="18"
                fill="#D9DDE0"
                stroke="#9EA4AA"
                strokeWidth="1.8"
              />
              {renderKeepsakeInfillSvg(keepsakeInfill, 210, 234, 13)}
            </g>
          )}
        </g>
      )}

      <text
        x="210"
        y="30"
        textAnchor="middle"
        fill="#7A5C6B"
        fontSize="12.5"
        fontFamily="Nunito, sans-serif"
        fontWeight="600"
      >
        {isPendantChain
          ? `Pendant Between Two Chains (45-Day Craft) · ${fitLabel}`
          : `Click any bead · ${usedCordLengthMm}/${fixedCordLengthMm} mm · ${nodes.length}/${maxBeadCount} beads`}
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
        {isPendantChain
          ? `${pendantLabel}${keepsakeInfill !== 'none' ? ' · With Keepsake Inlay' : ''}`
          : `Fully Beaded Bracelet · ${fitLabel}`}
      </text>
    </svg>
  );
}
