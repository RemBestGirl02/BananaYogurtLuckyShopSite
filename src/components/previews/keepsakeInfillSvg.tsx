export function renderKeepsakeInfillSvg(
  infill: string,
  cx: number,
  cy: number,
  r: number
) {
  if (infill === 'pet_fur') {
    return (
      <g>
        <circle cx={cx} cy={cy} r={r} fill="#FFF7F2" stroke="#DFC2CD" strokeWidth="1.5" />
        <path
          d={`M ${cx - r * 0.55} ${cy - r * 0.2} Q ${cx} ${cy - r * 0.5} ${cx + r * 0.55} ${cy + r * 0.1}`}
          fill="none"
          stroke="#7C6755"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path
          d={`M ${cx - r * 0.45} ${cy + r * 0.2} Q ${cx + r * 0.1} ${cy - r * 0.15} ${cx + r * 0.5} ${cy + r * 0.35}`}
          fill="none"
          stroke="#9E8773"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d={`M ${cx - r * 0.3} ${cy - r * 0.45} Q ${cx + r * 0.25} ${cy + r * 0.2} ${cx + r * 0.3} ${cy + r * 0.5}`}
          fill="none"
          stroke="#6A5645"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
      </g>
    );
  }
  if (infill === 'pet_ashes') {
    return (
      <g>
        <circle cx={cx} cy={cy} r={r} fill="#EFEAF0" stroke="#C8BCCB" strokeWidth="1.5" />
        <circle cx={cx - r * 0.2} cy={cy - r * 0.15} r={r * 0.42} fill="#FAF7FC" opacity="0.72" />
        <circle cx={cx + r * 0.25} cy={cy + r * 0.2} r={r * 0.18} fill="#8C828E" opacity="0.5" />
        <circle cx={cx - r * 0.28} cy={cy + r * 0.3} r={r * 0.12} fill="#6F6572" opacity="0.55" />
      </g>
    );
  }
  if (infill === 'confetti') {
    return (
      <g>
        <circle cx={cx} cy={cy} r={r} fill="#FFF5F8" stroke="#E5B8C8" strokeWidth="1.5" />
        <rect
          x={cx - r * 0.45}
          y={cy - r * 0.35}
          width="4"
          height="4"
          rx="1"
          fill="#E3658D"
          transform={`rotate(20 ${cx} ${cy})`}
        />
        <rect
          x={cx + r * 0.15}
          y={cy - r * 0.4}
          width="3.5"
          height="3.5"
          rx="1"
          fill="#E6AC3E"
          transform={`rotate(-15 ${cx} ${cy})`}
        />
        <rect
          x={cx - r * 0.2}
          y={cy + r * 0.18}
          width="4"
          height="4"
          rx="1"
          fill="#6EB89B"
          transform={`rotate(35 ${cx} ${cy})`}
        />
        <rect
          x={cx + r * 0.22}
          y={cy + r * 0.22}
          width="3.5"
          height="3.5"
          rx="1"
          fill="#7C9DD6"
          transform={`rotate(-25 ${cx} ${cy})`}
        />
      </g>
    );
  }
  return <circle cx={cx} cy={cy} r={r} fill="#F2E7EC" stroke="#D3B9C5" strokeWidth="1.2" />;
}
