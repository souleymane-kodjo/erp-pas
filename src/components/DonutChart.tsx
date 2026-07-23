interface DonutChartProps {
  name: string;
  pct: number;
  barColor: string;
}

export function DonutChart({ name, pct, barColor }: DonutChartProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div
        style={{
          width: 76,
          height: 76,
          borderRadius: '50%',
          background: `conic-gradient(${barColor} 0% ${pct}%, #DCE7DD ${pct}% 100%)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            background: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: "'Poppins',sans-serif",
            fontSize: 13,
            fontWeight: 700,
            color: '#1F2E35',
          }}
        >
          {pct}%
        </div>
      </div>
      <div style={{ fontSize: 12, color: '#1F2E35', textAlign: 'center' }}>{name}</div>
    </div>
  );
}
