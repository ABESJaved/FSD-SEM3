import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

const tooltipStyle = {
  backgroundColor: '#0e161d',
  border: '1px solid #2b3b4a',
  borderRadius: '10px',
  color: '#f1f5f9',
  fontSize: '12px',
};

export function GoalsPerMatchChart({ data = [] }) {
  if (!data.length) {
    return <p className="py-12 text-center text-sm text-slate-500">No completed matches available yet.</p>;
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
          <defs>
            <linearGradient id="goalsGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#16A34A" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2d3a" />
          <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
          <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip contentStyle={tooltipStyle} />
          <Area
            type="monotone"
            dataKey="totalGoals"
            name="Total Goals"
            stroke="#22C55E"
            strokeWidth={2.5}
            fill="url(#goalsGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
