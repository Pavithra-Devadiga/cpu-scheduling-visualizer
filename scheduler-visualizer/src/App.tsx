import { useState, useEffect } from 'react';
import { Cpu, Play, Copy, Check, Info } from 'lucide-react';
import { runSimulation } from './utils/algorithms';
import type { Process, SimulationResult } from './utils/algorithms';
import { generateOutputText } from './utils/parser';
import { ProcessTable } from './components/ProcessTable';
import { GanttChart } from './components/GanttChart';
import { StatsTable } from './components/StatsTable';
import { ComparisonCharts } from './components/ComparisonCharts';

export default function App() {
  const [processes, setProcesses] = useState<Process[]>([
    { name: 'A', arrivalTime: 0, serviceTime: 3 },
    { name: 'B', arrivalTime: 2, serviceTime: 6 },
    { name: 'C', arrivalTime: 4, serviceTime: 4 },
    { name: 'D', arrivalTime: 6, serviceTime: 5 },
    { name: 'E', arrivalTime: 8, serviceTime: 2 },
  ]);
  const [lastInstant, setLastInstant] = useState<number>(20);
  const [operation, setOperation] = useState<'trace' | 'stats'>('trace');
  
  // Available algorithms with default quantums
  const availableAlgos = [
    { type: '1', name: 'First Come First Serve (FCFS)', hasQuantum: false },
    { type: '2', name: 'Round Robin (RR)', hasQuantum: true, defaultQuantum: 4 },
    { type: '3', name: 'Shortest Process Next (SPN)', hasQuantum: false },
    { type: '4', name: 'Shortest Remaining Time (SRT)', hasQuantum: false },
    { type: '5', name: 'Highest Response Ratio Next (HRRN)', hasQuantum: false },
    { type: '6', name: 'Feedback (FB-1)', hasQuantum: false },
    { type: '7', name: 'Feedback with Varying Quantum (FB-2i)', hasQuantum: false },
    { type: '8', name: 'Aging', hasQuantum: true, defaultQuantum: 1 },
  ];

  const [selectedAlgos, setSelectedAlgos] = useState<{ type: string; quantum?: number }[]>([
    { type: '1' }, // FCFS default
  ]);
  const [quantumValues, setQuantumValues] = useState<Record<string, number>>({
    '2': 4,
    '8': 1,
  });

  const [results, setResults] = useState<SimulationResult[]>([]);
  const [rawOutput, setRawOutput] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [hasSimulated, setHasSimulated] = useState<boolean>(false);

  // Toggle algorithm selection
  const handleToggleAlgo = (type: string) => {
    const exists = selectedAlgos.find((a) => a.type === type);
    if (exists) {
      // Don't allow clearing all algos
      if (selectedAlgos.length === 1) return;
      setSelectedAlgos(selectedAlgos.filter((a) => a.type !== type));
    } else {
      const info = availableAlgos.find((a) => a.type === type);
      const quantum = info?.hasQuantum ? quantumValues[type] : undefined;
      setSelectedAlgos([...selectedAlgos, { type, quantum }]);
    }
  };

  // Handle quantum change
  const handleQuantumChange = (type: string, val: number) => {
    const qVal = Math.max(1, val);
    setQuantumValues({ ...quantumValues, [type]: qVal });
    
    // Update active algorithm list quantum if selected
    setSelectedAlgos(
      selectedAlgos.map((algo) => {
        if (algo.type === type) {
          return { ...algo, quantum: qVal };
        }
        return algo;
      })
    );
  };

  // Run simulation
  const handleRunSimulation = () => {
    // Ensure processes are sorted by arrival time (important for tie breakers)
    const sortedProcesses = [...processes].sort((a, b) => {
      if (a.arrivalTime === b.arrivalTime) {
        return a.name.localeCompare(b.name);
      }
      return a.arrivalTime - b.arrivalTime;
    });

    const simResults = runSimulation(selectedAlgos, sortedProcesses, lastInstant);
    setResults(simResults);

    // Format C++ raw output
    const rawText = generateOutputText(simResults, sortedProcesses, operation, lastInstant);
    setRawOutput(rawText);
    
    setHasSimulated(true);
  };

  // Copy raw output
  const handleCopy = () => {
    navigator.clipboard.writeText(rawOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Auto run when processes/algorithms change to keep UI synchronized
  useEffect(() => {
    if (hasSimulated) {
      handleRunSimulation();
    }
  }, [processes, lastInstant, selectedAlgos, operation]);

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <div className="header-logo">
          <Cpu size={32} />
          <div className="header-title">
            <h1>CPU Scheduling Visualizer</h1>
            <p>Interactive simulation dashboard & C++ code companion</p>
          </div>
        </div>
        <div className="header-actions">
          <button
            onClick={() => {
              setOperation(operation === 'trace' ? 'stats' : 'trace');
            }}
            className={`btn btn-secondary`}
          >
            Mode: {operation === 'trace' ? 'Timeline Trace' : 'Stats Summary'}
          </button>
          <button
            onClick={handleRunSimulation}
            className="btn btn-primary"
          >
            <Play size={16} />
            <span>Simulate</span>
          </button>
        </div>
      </header>

      {/* Grid Content */}
      <div className="dashboard-grid">
        {/* Left Side Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Process Table Configurator */}
          <ProcessTable
            processes={processes}
            setProcesses={setProcesses}
            lastInstant={lastInstant}
            setLastInstant={setLastInstant}
            setSelectedAlgos={setSelectedAlgos}
            setOperation={setOperation}
          />

          {/* Algorithm Selection Checklist */}
          <div className="card">
            <div className="card-title">
              <Cpu size={18} />
              <span>Select Algorithms</span>
            </div>
            <div className="algo-checkbox-list">
              {availableAlgos.map((algo) => {
                const isSelected = !!selectedAlgos.find((a) => a.type === algo.type);
                return (
                  <div
                    key={algo.type}
                    className={`algo-checkbox-item ${isSelected ? 'active' : ''}`}
                    onClick={() => handleToggleAlgo(algo.type)}
                  >
                    <div className="algo-checkbox-left">
                      <div className="checkbox-custom">
                        <Check size={12} />
                      </div>
                      <span className="algo-name">{algo.name}</span>
                    </div>

                    {algo.hasQuantum && (
                      <div
                        onClick={(e) => e.stopPropagation()} // Prevent toggling selection when editing quantum
                        style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                      >
                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>q:</span>
                        <input
                          type="number"
                          className="input-field algo-quantum-input"
                          value={quantumValues[algo.type] || algo.defaultQuantum}
                          onChange={(e) =>
                            handleQuantumChange(algo.type, parseInt(e.target.value, 10) || 1)
                          }
                          min="1"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side Simulator Outputs */}
        <main className="main-content">
          {!hasSimulated ? (
            <div className="card no-data-card">
              <Cpu size={48} />
              <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)' }}>
                No Simulation Data Yet
              </h2>
              <p style={{ fontSize: '14px', maxWidth: '400px', textAlign: 'center' }}>
                Configure your processes and select the scheduling strategies on the left, then click the **Simulate** button to start the analysis!
              </p>
              <button onClick={handleRunSimulation} className="btn btn-primary" style={{ marginTop: '12px' }}>
                <Play size={16} />
                <span>Run Default Simulation</span>
              </button>
            </div>
          ) : (
            <>
              {/* Main Visualizer Panel */}
              {operation === 'trace' ? (
                <GanttChart results={results} processes={processes} lastInstant={lastInstant} />
              ) : (
                <>
                  <StatsTable results={results} processes={processes} />
                  <ComparisonCharts results={results} />
                </>
              )}

              {/* Collapsible raw copy paste output console */}
              <div className="card">
                <div className="card-title" style={{ justifyContent: 'space-between', borderBottom: 'none', paddingBottom: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Info size={18} />
                    <span>C++ CLI Raw Output Console</span>
                  </div>
                  <button onClick={handleCopy} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }}>
                    {copied ? (
                      <>
                        <Check size={12} style={{ color: 'var(--success)' }} />
                        <span style={{ color: 'var(--success)' }}>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy size={12} />
                        <span>Copy Output</span>
                      </>
                    )}
                  </button>
                </div>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '8px 0 12px' }}>
                  This console contains the identical formatted output produced by the original C++ program. You can directly copy-paste this into homework files or text reports.
                </p>
                <textarea
                  readOnly
                  className="raw-output-textarea"
                  value={rawOutput}
                  onClick={(e) => (e.target as HTMLTextAreaElement).select()}
                />
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
