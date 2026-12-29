import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

const tooltipStyle = {
  backgroundColor: '#0e161d',
  border: '1px solid #2b3b4a',
  borderRadius: '10px',
  color: '#f1f5f9',
  fontSize: '12px',
};

export function GoalsPerTeamChart({ data = [] }) {
  if (!data.length) {
    return <p className="py-12 text-center text-sm text-slate-500">No match goal data available yet.</p>;
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2d3a" />
          <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={{ fontSize: '12px', color: '#cbd5e1' }} />
          <Bar dataKey="goalsFor" name="Goals For" fill="#16A34A" radius={[6, 6, 0, 0]} />
          <Bar dataKey="goalsAgainst" name="Goals Against" fill="#475569" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
