// Coin bleu portant le motif jaune de l'identité (direction A).
// Tracé provisoire, repris de la maquette : à remplacer par le vecteur officiel du graphiste dès qu'il est fourni.
export function MotifCorner({ className = 'motif-corner' }: { className?: string }) {
  return (
    <div className={className} aria-hidden="true">
      <svg width="100%" height="100%">
        <defs>
          <pattern id="scd-motif" width="420" height="420" patternUnits="userSpaceOnUse" patternTransform="scale(0.36)">
            <g fill="none" stroke="var(--scd-yellow)" strokeWidth="30" strokeLinecap="round" strokeLinejoin="round">
              <path d="M60 150 C 50 60, 190 50, 195 130 C 200 200, 100 210, 95 160" />
              <path d="M265 50 C 350 40, 390 120, 335 170 L 295 215" />
              <path d="M110 280 V 385 M 58 333 H 162" />
              <path d="M225 310 C 265 255, 325 355, 385 300" />
              <path d="M250 392 C 285 355, 340 355, 372 392" />
            </g>
            <g fill="var(--scd-yellow)">
              <circle cx="380" cy="235" r="18" />
              <circle cx="215" cy="225" r="16" />
              <circle cx="30" cy="250" r="14" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#scd-motif)" />
      </svg>
    </div>
  )
}
