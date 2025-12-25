import { useState, useRef, useEffect } from 'react';

interface Segment {
  number: number;
  color: string;
  startAngle: number;
  endAngle: number;
}

export function GameSpinner() {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [speed, setSpeed] = useState(50);
  const animationRef = useRef<number | undefined>(undefined);
  const startTimeRef = useRef<number | undefined>(undefined);
  const durationRef = useRef<number | undefined>(undefined);

  const segments: Segment[] = Array.from({ length: 10 }, (_, i: number) => ({
    number: i + 1,
    color: i % 2 === 0 ? '#dc2626' : '#000000',
    startAngle: (i * 36) - 90,
    endAngle: ((i + 1) * 36) - 90
  }));

  const createSegmentPath = (segment: Segment): string => {
    const startAngleRad = (segment.startAngle * Math.PI) / 180;
    const endAngleRad = (segment.endAngle * Math.PI) / 180;
    const innerRadius = 60;
    const outerRadius = 200;

    const x1 = Math.cos(startAngleRad) * innerRadius;
    const y1 = Math.sin(startAngleRad) * innerRadius;
    const x2 = Math.cos(startAngleRad) * outerRadius;
    const y2 = Math.sin(startAngleRad) * outerRadius;
    const x3 = Math.cos(endAngleRad) * outerRadius;
    const y3 = Math.sin(endAngleRad) * outerRadius;
    const x4 = Math.cos(endAngleRad) * innerRadius;
    const y4 = Math.sin(endAngleRad) * innerRadius;

    return `M ${x1} ${y1} L ${x2} ${y2} A ${outerRadius} ${outerRadius} 0 0 1 ${x3} ${y3} L ${x4} ${y4} A ${innerRadius} ${innerRadius} 0 0 0 ${x1} ${y1}`;
  };

  const getTextPosition = (segment: Segment) => {
    const midAngle = ((segment.startAngle + segment.endAngle) / 2) * Math.PI / 180;
    const radius = 130;
    return {
      x: Math.cos(midAngle) * radius,
      y: Math.sin(midAngle) * radius
    };
  };

  const animate = (timestamp: number) => {
    if (!startTimeRef.current) startTimeRef.current = timestamp;
    const elapsed = timestamp - startTimeRef.current;
    const duration = durationRef.current || 3000;

    if (elapsed < duration) {
      const progress = elapsed / duration;
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const totalRotation = 360 * (5 + progress * 2);
      setRotation(prevRotation => prevRotation + totalRotation * 0.016);
      animationRef.current = requestAnimationFrame(animate);
    } else {
      setIsSpinning(false);
    }
  };

  const startSpin = () => {
    if (isSpinning) return;
    
    setIsSpinning(true);
    startTimeRef.current = undefined;
    durationRef.current = 5000 - (speed * 40) as number;
    
    animationRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <div className="game-spinner">
      <div className="spinner-container">
        <div className="arrow-indicator">
          <svg width="40" height="60" viewBox="0 0 40 60">
            <path d="M20 60 L35 35 L25 35 L25 0 L15 0 L15 35 L5 35 Z" fill="#fbbf24" stroke="#f59e0b" strokeWidth="2"/>
          </svg>
        </div>
        
        <svg 
          width="400" 
          height="400" 
          viewBox="-200 -200 400 400"
          className="spinner-wheel"
          style={{ transform: `rotate(${rotation}deg)` }}
        >
          {segments.map((segment) => {
            const textPos = getTextPosition(segment);
            return (
              <g key={segment.number}>
                <path
                  d={createSegmentPath(segment)}
                  fill={segment.color}
                  stroke="#ffffff"
                  strokeWidth="2"
                />
                <text
                  x={textPos.x}
                  y={textPos.y}
                  fill="#ffffff"
                  fontSize="36"
                  fontWeight="bold"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  transform={`rotate(${(segment.startAngle + segment.endAngle) / 2 + 90}, ${textPos.x}, ${textPos.y})`}
                >
                  {segment.number}
                </text>
              </g>
            );
          })}
          
          <circle cx="0" cy="0" r="50" fill="#1f2937" stroke="#ffffff" strokeWidth="2"/>
          <text x="0" y="0" fill="#ffffff" fontSize="18" fontWeight="bold" textAnchor="middle" dominantBaseline="middle">
            SPIN
          </text>
        </svg>
      </div>

      <div className="controls">
        <button 
          onClick={startSpin}
          disabled={isSpinning}
          className={`play-button ${isSpinning ? 'spinning' : ''}`}
        >
          {isSpinning ? 'SPINNING...' : 'PLAY'}
        </button>

        <div className="speed-control">
          <label htmlFor="speed-slider">Speed: {speed}%</label>
          <input
            id="speed-slider"
            type="range"
            min="10"
            max="100"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="speed-slider"
            disabled={isSpinning}
          />
        </div>
      </div>
    </div>
  );
}
