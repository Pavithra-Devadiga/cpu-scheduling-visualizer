import type { Process, SimulationResult } from './algorithms';

export interface ParsedInput {
  operation: 'trace' | 'stats';
  algorithms: { type: string; quantum?: number }[];
  lastInstant: number;
  processes: Process[];
}

// Parse custom C++ text format input
export function parseInputText(text: string): ParsedInput {
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 4) {
    throw new Error('Invalid input: Must contain at least 4 lines.');
  }

  const operation = lines[0].toLowerCase() === 'stats' ? 'stats' : 'trace';
  const algorithmChunk = lines[1];
  const lastInstant = parseInt(lines[2], 10);
  const processCount = parseInt(lines[3], 10);

  if (isNaN(lastInstant) || isNaN(processCount)) {
    throw new Error('Invalid input: Simulation time and process count must be integers.');
  }

  // Parse algorithms
  const algorithms: { type: string; quantum?: number }[] = [];
  const algoTokens = algorithmChunk.split(',');
  for (const token of algoTokens) {
    const parts = token.split('-');
    const type = parts[0];
    const quantum = parts.length > 1 ? parseInt(parts[1], 10) : undefined;
    algorithms.push({ type, quantum });
  }

  // Parse processes
  const processes: Process[] = [];
  for (let i = 0; i < processCount; i++) {
    const lineIndex = 4 + i;
    if (lineIndex >= lines.length) {
      throw new Error(`Invalid input: Expected details for ${processCount} processes, only found ${lines.length - 4}.`);
    }
    const procParts = lines[lineIndex].split(',');
    if (procParts.length < 3) {
      throw new Error(`Invalid process line: "${lines[lineIndex]}". Expected Name,Arrival,Service`);
    }
    const name = procParts[0].trim();
    const arrivalTime = parseInt(procParts[1].trim(), 10);
    const serviceTime = parseInt(procParts[2].trim(), 10);

    if (isNaN(arrivalTime) || isNaN(serviceTime)) {
      throw new Error(`Invalid numbers in process line: "${lines[lineIndex]}"`);
    }

    processes.push({ name, arrivalTime, serviceTime });
  }

  return {
    operation,
    algorithms,
    lastInstant,
    processes,
  };
}

// Format number in C++ style "%3d  " (width 3, right aligned, plus 2 trailing spaces)
function formatInt3d(val: number): string {
  const s = val.toString();
  if (s.length === 1) return `  ${s}  `;
  if (s.length === 2) return ` ${s}  `;
  return `${s}  `;
}

// Format float in C++ style "%2.2f" with optional leading space if < 10
function formatFloat(val: number): string {
  const s = val.toFixed(2);
  if (val >= 10) {
    return `${s}`;
  }
  return ` ${s}`;
}

const ALGORITHM_NAMES: Record<string, string> = {
  '1': 'FCFS',
  '2': 'RR-',
  '3': 'SPN',
  '4': 'SRT',
  '5': 'HRRN',
  '6': 'FB-1',
  '7': 'FB-2i',
  '8': 'Aging',
};

// Generate custom C++ style text output
export function generateOutputText(
  results: SimulationResult[],
  processes: Process[],
  operation: 'trace' | 'stats',
  lastInstant: number
): string {
  let output = '';

  results.forEach((res) => {
    if (operation === 'trace') {
      // Trace Header
      let prefix = ALGORITHM_NAMES[res.algorithmId.split('-')[0]] || '';
      if (res.algorithmId.startsWith('2-')) {
        prefix += res.algorithmId.split('-')[1];
      }
      // Pad prefix to 6 chars
      while (prefix.length < 6) {
        prefix += ' ';
      }

      output += prefix;
      for (let i = 0; i <= lastInstant; i++) {
        output += `${i % 10} `;
      }
      output += '\n';
      output += '------------------------------------------------\n';

      // Timelines
      processes.forEach((proc, pIdx) => {
        // Name + 5 spaces + "|"
        let namePart = proc.name;
        while (namePart.length < 6) {
          namePart += ' ';
        }
        output += `${namePart}|`;

        for (let t = 0; t < lastInstant; t++) {
          output += `${res.timeline[t]?.[pIdx] || ' '}|`;
        }
        output += ' \n';
      });
      output += '------------------------------------------------\n\n';
    } else {
      // Stats Header
      let algoTitle = ALGORITHM_NAMES[res.algorithmId.split('-')[0]] || '';
      if (res.algorithmId.startsWith('2-')) {
        algoTitle += res.algorithmId.split('-')[1];
      }
      output += `${algoTitle}\n`;

      // Process line
      output += 'Process    ';
      processes.forEach((p) => {
        output += `|  ${p.name}  `;
      });
      output += '|\n';

      // Arrival line
      output += 'Arrival    ';
      processes.forEach((p) => {
        output += `|${formatInt3d(p.arrivalTime)}`;
      });
      output += '|\n';

      // Service line
      output += 'Service    |';
      processes.forEach((p) => {
        output += `${formatInt3d(p.serviceTime)}|`;
      });
      output += ' Mean|\n';

      // Finish line
      output += 'Finish     ';
      res.finishTimes.forEach((ft) => {
        output += `|${formatInt3d(ft)}`;
      });
      output += '|-----|\n';

      // Turnaround line
      output += 'Turnaround |';
      let sumTurn = 0;
      res.finishTimes.forEach((_, pIdx) => {
        const turn = res.turnaroundTimes[pIdx];
        output += `${formatInt3d(turn)}|`;
        sumTurn += turn;
      });
      const meanTurn = sumTurn / processes.length;
      output += `${formatFloat(meanTurn)}|\n`;

      // NormTurn line
      output += 'NormTurn   |';
      let sumNorm = 0;
      res.normTurns.forEach((nt) => {
        output += `${formatFloat(nt)}|`;
        sumNorm += nt;
      });
      const meanNorm = sumNorm / processes.length;
      output += `${formatFloat(meanNorm)}|\n\n`;
    }
  });

  return output;
}
