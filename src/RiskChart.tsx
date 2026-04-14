import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { RiskFactor } from './fusionEngine';

interface RiskChartProps {
  riskFactors: RiskFactor[];
}

const CATEGORY_COLORS: Record<string, string> = {
  critical: '#ff3366',
  elevated: '#ffaa00',
  moderate: '#00f2ff',
  normal: '#00ff88',
};

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: RiskFactor }>;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0].payload;
  return (
    <div
      style={{
        background: 'rgba(10, 14, 26, 0.95)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '8px',
        padding: '10px 14px',
        fontSize: '12px',
        color: '#e8ecf4',
        boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: '4px' }}>{data.name}</div>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600 }}>
          {data.score}%
        </span>
        <span
          style={{
            fontSize: '10px',
            padding: '2px 6px',
            borderRadius: '4px',
            background: CATEGORY_COLORS[data.category] + '22',
            color: CATEGORY_COLORS[data.category],
            fontWeight: 700,
            textTransform: 'uppercase',
          }}
        >
          {data.category}
        </span>
      </div>
    </div>
  );
}

export default function RiskChart({ riskFactors }: RiskChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={riskFactors}
        layout="vertical"
        margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
        barCategoryGap="20%"
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="rgba(255,255,255,0.04)"
          horizontal={false}
        />
        <XAxis
          type="number"
          domain={[0, 100]}
          tick={{ fill: '#505a72', fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }}
          axisLine={{ stroke: 'rgba(255,255,255,0.06)' }}
          tickLine={false}
        />
        <YAxis
          type="category"
          dataKey="name"
          width={130}
          tick={{ fill: '#8892a8', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
        <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={18}>
          {riskFactors.map((entry, index) => (
            <Cell key={index} fill={CATEGORY_COLORS[entry.category]} fillOpacity={0.8} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
