import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { BarChart3 } from 'lucide-react';
import type { SimulationResult } from '../utils/algorithms';

interface ComparisonChartsProps {
  results: SimulationResult[];
}

export const ComparisonCharts: React.FC<ComparisonChartsProps> = ({ results }) => {
  // Filter out Aging algorithm since stats are N/A
  const validData = results
    .filter((res) => !res.algorithmName.toLowerCase().includes('aging'))
    .map((res) => ({
      name: res.algorithmName,
      meanTurnaround: parseFloat(res.meanTurnaround.toFixed(2)),
      meanNormTurn: parseFloat(res.meanNormTurn.toFixed(2)),
    }));

  if (validData.length === 0) return null;

  const colors = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#84cc16', '#ef4444', '#8b5cf6'];

  return (
    <div className="card">
      <div className="card-title">
        <BarChart3 size={18} />
        <span>Performance Charts</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginTop: '10px' }}>
        {/* Mean Turnaround Chart */}
        <div>
          <h4 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '10px', textAlign: 'center' }}>
            Mean Turnaround Time (Lower is Better)
          </h4>
          <div style={{ height: '220px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={validData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} tickLine={false} />
                <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#121826', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px' }}
                  labelStyle={{ color: 'var(--text-primary)', fontWeight: 600 }}
                />
                <Bar dataKey="meanTurnaround" radius={[4, 4, 0, 0]}>
                  {validData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Mean Normalized Turnaround Chart */}
        <div>
          <h4 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '10px', textAlign: 'center' }}>
            Mean Normalized Turnaround Time (Lower is Better)
          </h4>
          <div style={{ height: '220px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={validData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} tickLine={false} />
                <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#121826', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px' }}
                  labelStyle={{ color: 'var(--text-primary)', fontWeight: 600 }}
                />
                <Bar dataKey="meanNormTurn" radius={[4, 4, 0, 0]}>
                  {validData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
