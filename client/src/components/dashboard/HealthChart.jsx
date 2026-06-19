import React, { useState } from 'react';

const HealthChart = ({ results = [] }) => {
  const [hoveredPoint, setHoveredPoint] = useState(null);

  // Extract results that contain metric values
  const dataPoints = results
    .filter(r => r.metrics && (r.metrics.bloodSugar || r.metrics.cholesterol || (r.metrics.get && (r.metrics.get('bloodSugar') || r.metrics.get('cholesterol')))))
    .map(r => {
      // Handle Mongoose Map representation fallback if it is populated as a map vs plain object
      const metricsObj = r.metrics instanceof Map ? Object.fromEntries(r.metrics) : r.metrics;
      const bloodSugar = metricsObj.bloodSugar || null;
      const cholesterol = metricsObj.cholesterol || null;
      
      return {
        date: new Date(r.uploadedAt || r.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        bloodSugar,
        cholesterol,
        rawDate: new Date(r.uploadedAt || r.createdAt)
      };
    })
    .sort((a, b) => a.rawDate - b.rawDate);

  if (dataPoints.length === 0) {
    return (
      <div className="glass-card" style={{ padding: '30px', textAlign: 'center', color: 'var(--text-secondary)' }}>
        <h4>No health metrics recorded yet.</h4>
        <p style={{ fontSize: '0.8rem', marginTop: '6px' }}>Pathology reports containing Fasting Blood Sugar or Cholesterol will automatically show here.</p>
      </div>
    );
  }

  // SVG parameters
  const svgWidth = 600;
  const svgHeight = 280;
  const paddingX = 60;
  const paddingY = 40;

  const chartWidth = svgWidth - paddingX * 2;
  const chartHeight = svgHeight - paddingY * 2;

  // Ranges
  const minBS = 60;
  const maxBS = 200;
  const minChol = 100;
  const maxChol = 300;

  // Coordinate conversion helper
  const getX = (index) => {
    if (dataPoints.length <= 1) return paddingX + chartWidth / 2;
    return paddingX + (index * chartWidth) / (dataPoints.length - 1);
  };

  const getBSY = (val) => {
    if (!val) return null;
    const clamped = Math.max(minBS, Math.min(maxBS, val));
    return svgHeight - paddingY - ((clamped - minBS) * chartHeight) / (maxBS - minBS);
  };

  const getCholY = (val) => {
    if (!val) return null;
    const clamped = Math.max(minChol, Math.min(maxChol, val));
    return svgHeight - paddingY - ((clamped - minChol) * chartHeight) / (maxChol - minChol);
  };

  // Generate path strings
  let bsPath = '';
  let cholPath = '';

  dataPoints.forEach((pt, i) => {
    const x = getX(i);
    
    if (pt.bloodSugar) {
      const y = getBSY(pt.bloodSugar);
      bsPath += (bsPath === '' ? 'M' : 'L') + ` ${x} ${y}`;
    }
    
    if (pt.cholesterol) {
      const y = getCholY(pt.cholesterol);
      cholPath += (cholPath === '' ? 'M' : 'L') + ` ${x} ${y}`;
    }
  });

  return (
    <div className="glass-card" style={{ padding: '24px', marginBottom: '4px' }}>
      <div className="flex-between" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', margin: 0 }}>Clinical Health Metrics Tracker</h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Biomarker logs calculated across historical reports</span>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', gap: '16px', fontSize: '0.8rem', fontWeight: 600 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ width: '12px', height: '4px', background: 'var(--primary)', borderRadius: '2px' }}></div>
            <span style={{ color: 'var(--text-primary)' }}>Blood Sugar (mg/dL)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ width: '12px', height: '4px', background: 'var(--secondary)', borderRadius: '2px' }}></div>
            <span style={{ color: 'var(--text-primary)' }}>Cholesterol (mg/dL)</span>
          </div>
        </div>
      </div>

      {/* SVG Canvas wrapper */}
      <div style={{ width: '100%', overflowX: 'auto' }}>
        <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} style={{ width: '100%', height: 'auto', minWidth: '500px', display: 'block' }}>
          
          {/* Y Axis Grid lines & Labels */}
          {[0, 0.25, 0.5, 0.75, 1].map((pct, idx) => {
            const y = paddingY + pct * chartHeight;
            const bsVal = Math.round(maxBS - pct * (maxBS - minBS));
            const cholVal = Math.round(maxChol - pct * (maxChol - minChol));
            return (
              <g key={idx}>
                {/* Horizontal line */}
                <line 
                  x1={paddingX} 
                  y1={y} 
                  x2={svgWidth - paddingX} 
                  y2={y} 
                  stroke="var(--border-color)" 
                  strokeDasharray="4 4" 
                  strokeWidth={1}
                />
                {/* Blood Sugar axis scale label (Left) */}
                <text x={paddingX - 10} y={y + 4} textAnchor="end" fill="var(--primary)" fontSize="10" fontWeight="bold">
                  {bsVal}
                </text>
                {/* Cholesterol axis scale label (Right) */}
                <text x={svgWidth - paddingX + 10} y={y + 4} textAnchor="start" fill="var(--secondary)" fontSize="10" fontWeight="bold">
                  {cholVal}
                </text>
              </g>
            );
          })}

          {/* X Axis Date Labels */}
          {dataPoints.map((pt, idx) => {
            const x = getX(idx);
            return (
              <text key={idx} x={x} y={svgHeight - paddingY + 20} textAnchor="middle" fill="var(--text-secondary)" fontSize="10" fontWeight="500">
                {pt.date}
              </text>
            );
          })}

          {/* Lines paths */}
          {bsPath && (
            <path 
              d={bsPath} 
              fill="none" 
              stroke="var(--primary)" 
              strokeWidth={3} 
              strokeLinecap="round" 
              strokeLinejoin="round"
            />
          )}
          {cholPath && (
            <path 
              d={cholPath} 
              fill="none" 
              stroke="var(--secondary)" 
              strokeWidth={3} 
              strokeLinecap="round" 
              strokeLinejoin="round"
            />
          )}

          {/* Interactive circles */}
          {dataPoints.map((pt, idx) => {
            const x = getX(idx);
            const bsY = getBSY(pt.bloodSugar);
            const cholY = getCholY(pt.cholesterol);

            return (
              <g key={idx} onMouseEnter={() => setHoveredPoint(pt)} onMouseLeave={() => setHoveredPoint(null)}>
                {/* Blood sugar marker */}
                {pt.bloodSugar && (
                  <circle 
                    cx={x} 
                    cy={bsY} 
                    r={hoveredPoint === pt ? 7 : 5} 
                    fill="#ffffff" 
                    stroke="var(--primary)" 
                    strokeWidth={3}
                    style={{ transition: 'all 0.1s ease', cursor: 'pointer' }}
                  />
                )}

                {/* Cholesterol marker */}
                {pt.cholesterol && (
                  <circle 
                    cx={x} 
                    cy={cholY} 
                    r={hoveredPoint === pt ? 7 : 5} 
                    fill="#ffffff" 
                    stroke="var(--secondary)" 
                    strokeWidth={3}
                    style={{ transition: 'all 0.1s ease', cursor: 'pointer' }}
                  />
                )}

                {/* Catch areas */}
                <rect
                  x={x - 15}
                  y={paddingY}
                  width={30}
                  height={chartHeight}
                  fill="transparent"
                  style={{ cursor: 'pointer' }}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Floating Tooltip Summary Card */}
      {hoveredPoint && (
        <div style={{
          marginTop: '15px',
          background: 'rgba(0, 0, 0, 0.02)',
          border: '1px solid var(--border-color)',
          borderRadius: '8px',
          padding: '12px',
          fontSize: '0.8rem',
          display: 'flex',
          justifyContent: 'space-around',
          textAlign: 'center'
        }}>
          <div>
            <span style={{ color: 'var(--text-muted)' }}>Date Checked</span>
            <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{hoveredPoint.date}</div>
          </div>
          {hoveredPoint.bloodSugar && (
            <div>
              <span style={{ color: 'var(--primary)' }}>Fasting Blood Sugar</span>
              <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{hoveredPoint.bloodSugar} mg/dL</div>
            </div>
          )}
          {hoveredPoint.cholesterol && (
            <div>
              <span style={{ color: 'var(--secondary)' }}>Total Cholesterol</span>
              <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{hoveredPoint.cholesterol} mg/dL</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default HealthChart;
