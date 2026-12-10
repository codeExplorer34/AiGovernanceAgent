interface GovernanceScoreGaugeProps {
  score: number;
}

export function GovernanceScoreGauge({ score }: GovernanceScoreGaugeProps) {
  // Calculate the arc path for the gauge
  const radius = 80;
  const strokeWidth = 12;
  const center = 100;
  const circumference = 2 * Math.PI * radius;
  const trackLength = circumference * 0.75; // 270 degree arc
  const scoreLength = trackLength * (score / 100);

  // Determine color based on score
  const getColor = () => {
    if (score >= 80) return "var(--allowed)";
    if (score >= 60) return "var(--flagged)";
    return "var(--blocked)";
  };

  return (
    <div className="relative w-48 h-48">
      <svg viewBox="0 0 200 200" className="size-full rotate-[135deg]">
        {/* Background arc */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="var(--muted)"
          strokeWidth={strokeWidth}
          strokeDasharray={`${trackLength} ${circumference}`}
          strokeLinecap="round"
        />
        
        {/* Score arc */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={getColor()}
          strokeWidth={strokeWidth}
          strokeDasharray={`${scoreLength} ${circumference}`}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      
      {/* Score text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-4xl font-semibold" style={{ color: getColor() }}>
          {score}%
        </div>
        <div className="text-sm text-muted-foreground mt-1">Governance</div>
        <div className="text-sm text-muted-foreground">Score</div>
      </div>
    </div>
  );
}

