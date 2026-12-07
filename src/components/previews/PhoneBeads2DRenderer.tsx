import type { PhoneBeadsSceneSpec } from '../../engine/types';
import { renderKeepsakeInfillSvg } from './keepsakeInfillSvg';

export interface PhoneBeadsRendererProps {
  scene: PhoneBeadsSceneSpec;
  activeBeadSlot?: number;
  onSelectBeadSlot?: (index: number) => void;
}

/**
 * Clean 2D SVG visual renderer driven purely by PhoneBeadsSceneSpec.
 * A future 3D Three.js/WebGL renderer can implement the exact same
 * PhoneBeadsRendererProps contract without modifying configurator or pricing logic.
 */
export function PhoneBeads2DRenderer({
  scene,
  activeBeadSlot,
  onSelectBeadSlot,
}: PhoneBeadsRendererProps) {
  const { cordGeometry, nodes, usedCordLengthMm, fixedCordLengthMm, maxBeadCount } = scene;

  return (
    <svg
      viewBox="0 0 420 340"
      className="w-full h-full select-none"
      role="img"
      aria-label={`Live phone bead string preview with ${nodes.length} beads (${usedCordLengthMm} of ${fixedCordLengthMm} mm)`}
    >
      {/* Phone tether loop & honey-gold clasp at bottom */}
      <path
        d="M 210 264 L 210 300 Q 210 318 228 318 Q 246 318 246 300 Q 246 284 218 272"
        fill="none"
        stroke="#DFC4CE"
        strokeWidth="3"
      />
      <circle
        cx="210"
        cy="260"
        r="8"
        fill="#F0C05A"
        stroke="#C6912C"
        strokeWidth="1.5"
      />

      {/* Fixed-length woven cord path */}
      <ellipse
        cx={cordGeometry.cx}
        cy={cordGeometry.cy}
        rx={cordGeometry.rx}
        ry={cordGeometry.ry}
        fill="none"
        stroke="#DFC4CE"
        strokeWidth="2.8"
        strokeDasharray="3 2"
      />

      {/* Empty cord prompt */}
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
            Empty {fixedCordLengthMm} mm cord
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

      {/* Individual selectable beads placed proportionally along the fixed cord */}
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
            aria-label={`Select bead #${node.index + 1}: ${node.name} (${node.sizeMm}mm)`}
            className="cursor-pointer focus:outline-none"
          >
            {isActive && (
              <circle
                cx={x}
                cy={y}
                r={r + 5}
                fill="none"
                stroke="#D64572"
                strokeWidth="2.4"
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
                  strokeOpacity={!node.enabled ? 0.95 : isActive ? 0.85 : 0.25}
                  strokeWidth={!node.enabled ? 2.2 : isActive ? 1.8 : 1.2}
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
                  r={r * 0.26}
                  fill="#FFFFFF"
                  fillOpacity={node.materialFinish === 'pearl' ? '0.82' : '0.56'}
                />
              </g>
            )}

            <text
              x={x}
              y={y + r + 11}
              textAnchor="middle"
              fontSize="8.5"
              fontFamily="JetBrains Mono, monospace"
              fill={isActive ? '#D64572' : '#7A5C6B'}
              fontWeight={isActive ? '700' : '500'}
            >
              {node.index + 1}
            </text>

            {isKeepsake && (
              <circle
                cx={x + r * 0.7}
                cy={y - r * 0.7}
                r="3.5"
                fill="#D98A1A"
                stroke="#FFF9F0"
                strokeWidth="1"
              />
            )}
          </g>
        );
      })}

      {/* Header status caption */}
      <text
        x="210"
        y="30"
        textAnchor="middle"
        fill="#7A5C6B"
        fontSize="12.5"
        fontFamily="Nunito, sans-serif"
        fontWeight="600"
      >
        Click any bead to select · {usedCordLengthMm}/{fixedCordLengthMm} mm · {nodes.length}/{maxBeadCount} beads
      </text>
    </svg>
  );
}
