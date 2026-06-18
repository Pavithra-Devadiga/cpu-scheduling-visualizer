import { useState } from 'react';
import { Plus, Trash2, RotateCcw, Upload, FileText } from 'lucide-react';
import type { Process } from '../utils/algorithms';
import { parseInputText } from '../utils/parser';

interface ProcessTableProps {
  processes: Process[];
  setProcesses: (procs: Process[]) => void;
  lastInstant: number;
  setLastInstant: (t: number) => void;
  setSelectedAlgos: (algos: { type: string; quantum?: number }[]) => void;
  setOperation: (op: 'trace' | 'stats') => void;
}

export const ProcessTable: React.FC<ProcessTableProps> = ({
  processes,
  setProcesses,
  lastInstant,
  setLastInstant,
  setSelectedAlgos,
  setOperation,
}) => {
  const [importText, setImportText] = useState('');
  const [showImporter, setShowImporter] = useState(false);
  const [error, setError] = useState('');

  // Presets from the C++ test cases
  const presets = [
    {
      name: 'Standard Case (01a-11a)',
      lastInstant: 20,
      algos: [{ type: '1' }], // FCFS
      operation: 'trace' as const,
      processes: [
        { name: 'A', arrivalTime: 0, serviceTime: 3 },
        { name: 'B', arrivalTime: 2, serviceTime: 6 },
        { name: 'C', arrivalTime: 4, serviceTime: 4 },
        { name: 'D', arrivalTime: 6, serviceTime: 5 },
        { name: 'E', arrivalTime: 8, serviceTime: 2 },
      ],
    },
    {
      name: 'Aging Case (12a)',
      lastInstant: 20,
      algos: [{ type: '8', quantum: 1 }], // Aging-1
      operation: 'trace' as const,
      processes: [
        { name: 'A', arrivalTime: 0, serviceTime: 2 },
        { name: 'B', arrivalTime: 2, serviceTime: 4 },
      ],
    },
    {
      name: 'Multi-Process Scale (10a)',
      lastInstant: 20,
      algos: [
        { type: '1' },
        { type: '2', quantum: 1 },
        { type: '2', quantum: 4 },
        { type: '3' },
        { type: '4' },
        { type: '5' },
        { type: '6' },
        { type: '7' },
        { type: '2', quantum: 2 },
      ],
      operation: 'trace' as const,
      processes: [
        { name: 'A', arrivalTime: 0, serviceTime: 3 },
        { name: 'B', arrivalTime: 2, serviceTime: 6 },
        { name: 'C', arrivalTime: 4, serviceTime: 4 },
        { name: 'D', arrivalTime: 6, serviceTime: 5 },
        { name: 'E', arrivalTime: 8, serviceTime: 2 },
      ],
    },
  ];

  const handleAddProcess = () => {
    const nextChar = String.fromCharCode(65 + processes.length); // A, B, C...
    setProcesses([...processes, { name: nextChar, arrivalTime: 0, serviceTime: 1 }]);
  };

  const handleRemoveProcess = (index: number) => {
    const newProcs = processes.filter((_, i) => i !== index);
    setProcesses(newProcs);
  };

  const handleFieldChange = (index: number, field: keyof Process, value: string | number) => {
    const newProcs = [...processes];
    if (field === 'name') {
      newProcs[index].name = value as string;
    } else {
      newProcs[index][field] = Math.max(0, parseInt(value as string) || 0);
    }
    setProcesses(newProcs);
  };

  const loadPreset = (presetIdx: number) => {
    const preset = presets[presetIdx];
    setProcesses(preset.processes);
    setLastInstant(preset.lastInstant);
    setSelectedAlgos(preset.algos);
    setOperation(preset.operation);
    setError('');
  };

  const handleImport = () => {
    try {
      const parsed = parseInputText(importText);
      setProcesses(parsed.processes);
      setLastInstant(parsed.lastInstant);
      setSelectedAlgos(parsed.algorithms);
      setOperation(parsed.operation);
      setShowImporter(false);
      setImportText('');
      setError('');
    } catch (err: any) {
      setError(err.message || 'Failed to parse input.');
    }
  };

  return (
    <div className="card">
      <div className="card-title">
        <FileText size={18} />
        <span>Configure Simulation</span>
      </div>

      <div className="form-group">
        <label className="form-label">Quick Presets</label>
        <div className="preset-container">
          {presets.map((p, idx) => (
            <button
              key={idx}
              type="button"
              className="preset-btn"
              onClick={() => loadPreset(idx)}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      <div className="form-group" style={{ display: 'flex', gap: '8px' }}>
        <button
          type="button"
          className="btn btn-secondary"
          style={{ flex: 1 }}
          onClick={() => setShowImporter(!showImporter)}
        >
          <Upload size={14} />
          <span>{showImporter ? 'Hide Importer' : 'Import C++ Text'}</span>
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            setProcesses([
              { name: 'A', arrivalTime: 0, serviceTime: 3 },
              { name: 'B', arrivalTime: 2, serviceTime: 6 },
            ]);
            setError('');
          }}
          title="Reset Processes"
        >
          <RotateCcw size={14} />
        </button>
      </div>

      {showImporter && (
        <div className="form-group" style={{ background: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
          <label className="form-label">Paste C++ input.txt format</label>
          <textarea
            className="raw-output-textarea"
            style={{ height: '120px', marginBottom: '8px' }}
            placeholder={`trace\n1,2-4\n20\n2\nA,0,3\nB,2,6`}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
          />
          {error && <p style={{ color: 'var(--error)', fontSize: '12px', marginBottom: '8px' }}>{error}</p>}
          <button
            type="button"
            className="btn btn-primary"
            style={{ width: '100%', padding: '6px 12px', fontSize: '12px' }}
            onClick={handleImport}
            disabled={!importText.trim()}
          >
            Load Importer Data
          </button>
        </div>
      )}

      <div className="form-group">
        <label className="form-label">Simulation Time Limit</label>
        <input
          type="number"
          className="input-field"
          value={lastInstant}
          onChange={(e) => setLastInstant(Math.max(1, parseInt(e.target.value) || 1))}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Processes</label>
        <div className="process-editor-list">
          <div className="process-editor-row header-row">
            <div>Name</div>
            <div>Arrival</div>
            <div>Service</div>
            <div></div>
          </div>
          {processes.map((proc, idx) => (
            <div key={idx} className="process-editor-row">
              <input
                type="text"
                className="input-field"
                style={{ padding: '6px' }}
                value={proc.name}
                onChange={(e) => handleFieldChange(idx, 'name', e.target.value)}
              />
              <input
                type="number"
                className="input-field"
                style={{ padding: '6px', textAlign: 'center' }}
                value={proc.arrivalTime}
                onChange={(e) => handleFieldChange(idx, 'arrivalTime', e.target.value)}
              />
              <input
                type="number"
                className="input-field"
                style={{ padding: '6px', textAlign: 'center' }}
                value={proc.serviceTime}
                onChange={(e) => handleFieldChange(idx, 'serviceTime', e.target.value)}
              />
              <button
                type="button"
                className="btn btn-danger btn-icon-only"
                style={{ padding: '6px' }}
                onClick={() => handleRemoveProcess(idx)}
                disabled={processes.length <= 1}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          style={{ width: '100%' }}
          onClick={handleAddProcess}
        >
          <Plus size={14} />
          <span>Add Process</span>
        </button>
      </div>
    </div>
  );
};
