import {
  ResponsiveContainer,
  BarChart,
  Bar,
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

export function ScoringLeaderboardChart({ players = [] }) {
  const chartData = players.slice(0, 8).map((p) => ({
    name: p.name.split(' ').slice(-1)[0],
    fullName: p.name,
    goals: p.statistics?.goals || 0,
    assists: p.statistics?.assists || 0,
  }));

  if (!chartData.length) {
    return <p className="py-12 text-center text-sm text-slate-500">No player scoring records available yet.</p>;
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2d3a" horizontal={false} />
          <XAxis type="number" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="name"
            stroke="#cbd5e1"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            width={85}
          />
          <Tooltip contentStyle={tooltipStyle} />
          <Bar dataKey="goals" name="Goals" fill="#16A34A" radius={[0, 6, 6, 0]} />
          <Bar dataKey="assists" name="Assists" fill="#0EA5E9" radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
