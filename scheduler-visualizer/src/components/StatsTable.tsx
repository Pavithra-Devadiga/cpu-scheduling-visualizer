import { useState } from 'react';
import { BarChart2, Table } from 'lucide-react';
import type { Process, SimulationResult } from '../utils/algorithms';

interface StatsTableProps {
  results: SimulationResult[];
  processes: Process[];
}

export const StatsTable: React.FC<StatsTableProps> = ({ results, processes }) => {
  const [activeTabIdx, setActiveTabIdx] = useState<number>(0);

  if (results.length === 0) return null;
  const currentResult = results[activeTabIdx] || results[0];
  const isAging = currentResult?.algorithmName.toLowerCase().includes('aging');

  return (
    <div className="card">
      <div className="card-title">
        <Table size={18} />
        <span>Performance Statistics</span>
      </div>

      {/* Algorithm Tabs */}
      <div className="tabs-header">
        {results.map((res, idx) => (
          <button
            key={res.algorithmId}
            className={`tab-btn ${activeTabIdx === idx ? 'active' : ''}`}
            onClick={() => setActiveTabIdx(idx)}
          >
            {res.algorithmName}
          </button>
        ))}
      </div>

      {/* Detailed statistics table */}
      <div style={{ marginBottom: '24px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '12px' }}>
          Details for: <span style={{ color: 'var(--accent-color)' }}>{currentResult.algorithmName}</span>
        </h3>
        
        {isAging ? (
          <div className="no-data-card" style={{ padding: '24px 16px' }}>
            <BarChart2 size={32} />
            <p style={{ fontSize: '13px', textAlign: 'center' }}>
              Aging is a priority-scheduling aging simulation that runs continuously over time. Standard metrics (Finish, Turnaround) are not defined for Aging.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="stats-table">
              <thead>
                <tr>
                  <th>Metric</th>
                  {processes.map((p, idx) => (
                    <th key={p.name}>
                      <span className={`process-badge p-color-${idx % 10}`} style={{ margin: 0 }}>{p.name}</span>
                    </th>
                  ))}
                  <th style={{ background: 'rgba(99,102,241,0.05)', color: 'var(--accent-color)' }}>Mean</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Arrival Time</td>
                  {processes.map((p) => (
                    <td key={p.name}>{p.arrivalTime}</td>
                  ))}
                  <td>-</td>
                </tr>
                <tr>
                  <td>Service Time</td>
                  {processes.map((p) => (
                    <td key={p.name}>{p.serviceTime}</td>
                  ))}
                  <td>-</td>
                </tr>
                <tr>
                  <td>Finish Time</td>
                  {currentResult.finishTimes.map((ft, idx) => (
                    <td key={idx}>{ft}</td>
                  ))}
                  <td>-</td>
                </tr>
                <tr>
                  <td>Turnaround Time</td>
                  {currentResult.turnaroundTimes.map((tt, idx) => (
                    <td key={idx}>{tt}</td>
                  ))}
                  <td style={{ fontWeight: 600, color: 'var(--accent-color)' }}>
                    {currentResult.meanTurnaround.toFixed(2)}
                  </td>
                </tr>
                <tr className="mean-row">
                  <td>Norm. Turnaround</td>
                  {currentResult.normTurns.map((nt, idx) => (
                    <td key={idx}>{nt.toFixed(2)}</td>
                  ))}
                  <td style={{ fontWeight: 700 }}>
                    {currentResult.meanNormTurn.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Side-by-side comparison summary */}
      {results.length > 1 && (
        <div>
          <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '12px' }}>
            Algorithm Efficiency Comparison
          </h3>
          <div className="table-responsive">
            <table className="stats-table">
              <thead>
                <tr>
                  <th>Algorithm</th>
                  <th>Mean Turnaround</th>
                  <th>Mean Norm. Turnaround</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {results.map((res) => {
                  const isResAging = res.algorithmName.toLowerCase().includes('aging');
                  return (
                    <tr key={res.algorithmId} style={{ background: res.algorithmId === currentResult.algorithmId ? 'rgba(255,255,255,0.02)' : 'none' }}>
                      <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{res.algorithmName}</td>
                      <td>{isResAging ? 'N/A' : res.meanTurnaround.toFixed(2)}</td>
                      <td>{isResAging ? 'N/A' : res.meanNormTurn.toFixed(2)}</td>
                      <td>
                        {isResAging ? (
                          <span style={{ color: 'var(--text-muted)' }}>Simulation Only</span>
                        ) : res.meanNormTurn <= Math.min(...results.filter(r => !r.algorithmName.toLowerCase().includes('aging')).map(r => r.meanNormTurn)) ? (
                          <span style={{ color: 'var(--success)', fontWeight: 600 }}>★ Best Efficiency</span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>Satisfactory</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
