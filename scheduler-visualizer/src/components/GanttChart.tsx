import { useState, Fragment } from 'react';
import { Play, Pause, SkipBack, Clock } from 'lucide-react';
import type { Process, SimulationResult } from '../utils/algorithms';

interface GanttChartProps {
  results: SimulationResult[];
  processes: Process[];
  lastInstant: number;
}

export const GanttChart: React.FC<GanttChartProps> = ({ results, processes, lastInstant }) => {
  const [playbackTime, setPlaybackTime] = useState<number>(lastInstant);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [timerId, setTimerId] = useState<any>(null);

  const togglePlay = () => {
    if (isPlaying) {
      if (timerId) clearInterval(timerId);
      setIsPlaying(false);
      setTimerId(null);
    } else {
      setIsPlaying(true);
      let curr = playbackTime >= lastInstant ? 0 : playbackTime;
      setPlaybackTime(curr);
      
      const id = setInterval(() => {
        setPlaybackTime((prev) => {
          if (prev >= lastInstant - 1) {
            clearInterval(id);
            setIsPlaying(false);
            return lastInstant;
          }
          return prev + 1;
        });
      }, 500); // 500ms per step
      setTimerId(id);
    }
  };

  const getCellClass = (char: string, pIdx: number) => {
    if (char === '*') return `gantt-cell running p-color-${pIdx % 10}`;
    if (char === '.') return 'gantt-cell waiting';
    return 'gantt-cell empty';
  };

  const renderCells = (res: SimulationResult, pIdx: number) => {
    const cells = [];
    for (let t = 0; t < lastInstant; t++) {
      const char = res.timeline[t]?.[pIdx] || ' ';
      const isVisible = t < playbackTime;
      const isCurrentStep = t === playbackTime - 1;

      cells.push(
        <div
          key={t}
          className={`${getCellClass(isVisible ? char : ' ', pIdx)} ${
            isCurrentStep && isVisible && char === '*' ? 'active-step' : ''
          }`}
          title={`Time ${t}: ${
            char === '*'
              ? 'Running'
              : char === '.'
              ? 'Waiting'
              : 'Inactive/Not Arrived'
          }`}
          style={{
            opacity: isVisible ? 1 : 0.2,
            transform: isCurrentStep && isVisible && char === '*' ? 'scale(1.1)' : 'none',
          }}
        >
          {char === '*' ? processes[pIdx].name : char === '.' ? '.' : ''}
        </div>
      );
    }
    return cells;
  };

  return (
    <div className="card gantt-chart-container">
      <div className="card-title" style={{ justifyContent: 'space-between', borderBottom: 'none', paddingBottom: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Clock size={18} />
          <span>Timeline Trace (Gantt Chart)</span>
        </div>
      </div>

      {/* Playback Controls */}
      <div className="playback-controls">
        <button
          className="btn btn-secondary btn-icon-only"
          onClick={() => {
            if (timerId) clearInterval(timerId);
            setIsPlaying(false);
            setPlaybackTime(0);
          }}
          title="Reset"
        >
          <SkipBack size={16} />
        </button>
        <button
          className="btn btn-primary btn-icon-only"
          onClick={togglePlay}
          title={isPlaying ? 'Pause' : 'Play Simulation'}
        >
          {isPlaying ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <input
          type="range"
          min="0"
          max={lastInstant}
          value={playbackTime}
          onChange={(e) => {
            if (timerId) clearInterval(timerId);
            setIsPlaying(false);
            setPlaybackTime(parseInt(e.target.value, 10));
          }}
          className="playback-slider"
        />
        <div className="playback-time">
          Time: <span style={{ color: 'var(--accent-color)' }}>{playbackTime}</span> / {lastInstant}
        </div>
      </div>

      {results.map((res) => {
        // Find which process is running at the current playback step
        let runningProcessName = 'Idle';
        let runningProcColor = '';
        if (playbackTime > 0 && playbackTime <= lastInstant) {
          const step = playbackTime - 1;
          const rIdx = res.timeline[step]?.indexOf('*');
          if (rIdx !== -1 && rIdx !== undefined) {
            runningProcessName = processes[rIdx].name;
            runningProcColor = `p-color-${rIdx % 10}`;
          }
        }

        // Find ready queue processes (arrived, waiting)
        const readyQueue: string[] = [];
        if (playbackTime > 0 && playbackTime <= lastInstant) {
          const step = playbackTime - 1;
          res.timeline[step]?.forEach((char, idx) => {
            if (char === '.') {
              readyQueue.push(processes[idx].name);
            }
          });
        }

        return (
          <div key={res.algorithmId} className="gantt-item">
            <div className="gantt-item-header">
              <div className="gantt-item-title">
                {res.algorithmName}
                <span>Type: {res.algorithmId}</span>
              </div>
              <div style={{ display: 'flex', gap: '12px', fontSize: '12px', alignItems: 'center' }}>
                <div>
                  CPU Status:{' '}
                  {runningProcessName !== 'Idle' ? (
                    <span className={`process-badge ${runningProcColor}`} style={{ margin: '0 4px', padding: '2px 6px', width: 'auto', height: 'auto', display: 'inline-block' }}>
                      {runningProcessName}
                    </span>
                  ) : (
                    <span style={{ color: 'var(--text-muted)' }}>Idle</span>
                  )}
                </div>
                {readyQueue.length > 0 && (
                  <div>
                    Ready Queue:{' '}
                    {readyQueue.map((name) => (
                      <span
                        key={name}
                        className={`process-badge p-color-${processes.findIndex((p) => p.name === name) % 10}`}
                        style={{ margin: '0 2px', padding: '2px 4px', width: 'auto', height: 'auto', display: 'inline-block', fontSize: '10px' }}
                      >
                        {name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="gantt-grid">
              {/* Timeline Header Row (Time Indices) */}
              <div className="gantt-label" style={{ borderRight: 'none' }}></div>
              <div className="gantt-timeline-wrapper">
                <div className="gantt-timeline-header-row">
                  {Array.from({ length: lastInstant }, (_, t) => (
                    <div key={t} className="gantt-time-cell" style={{ opacity: t < playbackTime ? 1 : 0.3 }}>
                      {t % 10}
                    </div>
                  ))}
                  <div className="gantt-time-cell" style={{ opacity: playbackTime === lastInstant ? 1 : 0.3 }}>
                    {lastInstant % 10}
                  </div>
                </div>
              </div>

              {/* Timelines for each process */}
              {processes.map((proc, pIdx) => (
                <Fragment key={proc.name}>
                  <div className="gantt-label">
                    <span className={`process-badge p-color-${pIdx % 10}`}>{proc.name}</span>
                  </div>
                  <div className="gantt-timeline-wrapper">
                    <div className="gantt-timeline-row">
                      {renderCells(res, pIdx)}
                    </div>
                  </div>
                </Fragment>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
