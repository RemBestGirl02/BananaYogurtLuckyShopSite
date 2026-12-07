import type { RingSceneSpec } from '../../engine/types';

export interface RingRendererProps {
  scene: RingSceneSpec;
  activeBeadSlot?: number;
  onSelectBeadSlot?: (index: number) => void;
}

/**
 * Clean 2D SVG ring renderer driven purely by RingSceneSpec.
 * A future 3D WebGL renderer implements the exact same RingRendererProps contract.
 */
export function Ring2DRenderer({
  scene,
  activeBeadSlot,
  onSelectBeadSlot,
}: RingRendererProps) {
  const {
    designStyle,
    ringSizeLabel,
    fixedCordLengthMm,
    usedCordLengthMm,
    maxBeadCount,
    existingDesignKey,
    existingDesignLabel,
    bandGeometry,
    nodes,
  } = scene;

  const isExisting = designStyle === 'existing_design';

  return (
    <svg
      viewBox="0 0 420 340"
      className="w-full h-full select-none"
      role="img"
      aria-label={
        isExisting
          ? `Live silver ring preview: ${existingDesignLabel}, ${ringSizeLabel}`
          : `Live DIY beaded ring preview with ${nodes.length} beads (${usedCordLengthMm} of ${fixedCordLengthMm} mm)`
      }
    >
      {/* Pastel ceramic ring dish backdrop */}
      <ellipse
        cx="210"
        cy="202"
        rx="132"
        ry="68"
        fill="#FBE8EE"
        stroke="#F0C6D4"
        strokeWidth="1.5"
      />
      <ellipse
        cx="210"
        cy="198"
        rx="114"
        ry="54"
        fill="#FFF9FC"
        stroke="#F4D5DF"
        strokeWidth="1.2"
      />

      {!isExisting ? (
        <g>
          {/* DIY Beaded Ring elastic thread */}
          <ellipse
            cx={bandGeometry.cx}
            cy={bandGeometry.cy}
            rx={bandGeometry.rx}
            ry={bandGeometry.ry}
            fill="none"
            stroke="#DFC4CE"
            strokeWidth="2.4"
            strokeDasharray="3 2"
          />

          {nodes.length === 0 && (
            <text
              x="210"
              y="182"
              textAnchor="middle"
              fill="#7A5C6B"
              fontSize="11"
              fontFamily="Nunito, sans-serif"
              fontWeight="600"
            >
              Empty {ringSizeLabel} band ({fixedCordLengthMm} mm)
            </text>
          )}

          {nodes.map((node) => {
            const isActive = activeBeadSlot === node.index;
            const { x, y } = node.position;
            const r = node.radius;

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
                aria-label={`Select ring bead #${node.index + 1}: ${node.name} (${node.sizeMm}mm)`}
                className="cursor-pointer focus:outline-none"
              >
                {isActive && (
                  <circle
                    cx={x}
                    cy={y}
                    r={r + 4}
                    fill="none"
                    stroke="#D64572"
                    strokeWidth="2.2"
                    strokeDasharray="3 2"
                  />
                )}
                <circle
                  cx={x}
                  cy={y}
                  r={r}
                  fill={node.colorHex}
                  stroke={!node.enabled ? '#C53057' : '#3E2733'}
                  strokeOpacity={!node.enabled ? 0.95 : isActive ? 0.85 : 0.25}
                  strokeWidth={!node.enabled ? 2 : isActive ? 1.8 : 1.1}
                />
                {node.secondaryHex && (
                  <path
                    d={`M ${x} ${y - r + 1.2} A ${r - 1.2} ${r - 1.2} 0 0 1 ${x} ${y + r - 1.2} Z`}
                    fill={node.secondaryHex}
                    fillOpacity="0.45"
                  />
                )}
                <circle
                  cx={x - r * 0.28}
                  cy={y - r * 0.28}
                  r={r * 0.24}
                  fill="#FFFFFF"
                  fillOpacity={node.materialFinish === 'pearl' ? '0.78' : '0.52'}
                />
              </g>
            );
          })}
        </g>
      ) : (
        <g>
          {/* Existing Studio Silver Design */}
          <ellipse
            cx={bandGeometry.cx}
            cy={186}
            rx={bandGeometry.rx * 0.84}
            ry={bandGeometry.ry * 0.84}
            fill="none"
            stroke="#B6BCC2"
            strokeWidth="12"
          />
          <ellipse
            cx={bandGeometry.cx}
            cy={183}
            rx={bandGeometry.rx * 0.84}
            ry={bandGeometry.ry * 0.84}
            fill="none"
            stroke="#E5E8EB"
            strokeWidth="3"
          />
          {existingDesignKey === 'twisted_band_silver' ? (
            <ellipse
              cx={bandGeometry.cx}
              cy={186}
              rx={bandGeometry.rx * 0.84}
              ry={bandGeometry.ry * 0.84}
              fill="none"
              stroke="#8F969D"
              strokeWidth="5"
              strokeDasharray="6 6"
            />
          ) : existingDesignKey === 'bezel_solitaire' ? (
            <g>
              <circle cx="210" cy="146" r="18" fill="#D8DDE2" stroke="#90979E" strokeWidth="2" />
              <circle cx="210" cy="146" r="12" fill="#F2EFEA" stroke="#C5BEB3" strokeWidth="1" />
            </g>
          ) : (
            <g>
              <ellipse
                cx="210"
                cy="146"
                rx="24"
                ry="17"
                fill="#D8DDE2"
                stroke="#90979E"
                strokeWidth="2"
              />
              <ellipse
                cx="210"
                cy="146"
                rx="18"
                ry="12"
                fill="#ECEAE6"
                stroke="#C4C9CE"
                strokeWidth="1"
              />
            </g>
          )}
        </g>
      )}

      <text
        x="210"
        y="32"
        textAnchor="middle"
        fill="#7A5C6B"
        fontSize="12.5"
        fontFamily="Nunito, sans-serif"
        fontWeight="600"
      >
        {isExisting
          ? `${existingDesignLabel} (45-Day Studio Silver)`
          : `Click any bead · ${usedCordLengthMm}/${fixedCordLengthMm} mm · ${nodes.length}/${maxBeadCount} beads`}
      </text>

      <text
        x="210"
        y="318"
        textAnchor="middle"
        fill="#7A5C6B"
        fontSize="12"
        fontFamily="Nunito, sans-serif"
        fontWeight="600"
      >
        {isExisting ? 'Studio Silver Ring (45-Day Craft)' : 'DIY Beaded Ring'} · {ringSizeLabel}
      </text>
    </svg>
  );
}
