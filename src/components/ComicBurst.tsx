'use client'

interface ComicBurstProps {
  color?: string
  size?: number
  points?: number
  className?: string
  children?: React.ReactNode
}

export default function ComicBurst({
  color = '#FFE135',
  size = 200,
  points = 12,
  className = '',
  children,
}: ComicBurstProps) {
  // Generate starburst path
  const generateStarburst = () => {
    const innerRadius = size * 0.4
    const outerRadius = size * 0.5
    const centerX = size / 2
    const centerY = size / 2

    let path = ''
    for (let i = 0; i < points * 2; i++) {
      const angle = (i * Math.PI) / points - Math.PI / 2
      const radius = i % 2 === 0 ? outerRadius : innerRadius
      const x = centerX + radius * Math.cos(angle)
      const y = centerY + radius * Math.sin(angle)

      if (i === 0) {
        path += `M ${x} ${y} `
      } else {
        path += `L ${x} ${y} `
      }
    }
    path += 'Z'
    return path
  }

  return (
    <div className={`relative inline-block ${className}`} style={{ width: size, height: size }}>
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="absolute inset-0 w-full h-full"
      >
        <path
          d={generateStarburst()}
          fill={color}
          stroke="#000"
          strokeWidth="3"
        />
      </svg>
      {children && (
        <div className="absolute inset-0 flex items-center justify-center">
          {children}
        </div>
      )}
    </div>
  )
}
