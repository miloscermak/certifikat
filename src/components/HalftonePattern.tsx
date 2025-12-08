'use client'

interface HalftonePatternProps {
  className?: string
  opacity?: number
  dotSize?: number
  spacing?: number
}

export default function HalftonePattern({
  className = '',
  opacity = 0.1,
  dotSize = 2,
  spacing = 8,
}: HalftonePatternProps) {
  const patternId = `halftone-${Math.random().toString(36).substr(2, 9)}`

  return (
    <svg className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}>
      <defs>
        <pattern
          id={patternId}
          x="0"
          y="0"
          width={spacing}
          height={spacing}
          patternUnits="userSpaceOnUse"
        >
          <circle
            cx={spacing / 2}
            cy={spacing / 2}
            r={dotSize}
            fill={`rgba(0, 0, 0, ${opacity})`}
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  )
}
