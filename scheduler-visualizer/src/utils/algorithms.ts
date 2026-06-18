export interface Process {
  name: string;
  arrivalTime: number;
  serviceTime: number; // For Aging, this represents initial priority
}

export interface SimulationResult {
  algorithmId: string;
  algorithmName: string;
  timeline: string[][]; // timeline[time][processIndex] -> '*' or '.' or ' '
  finishTimes: number[];
  turnaroundTimes: number[];
  normTurns: number[];
  meanTurnaround: number;
  meanNormTurn: number;
}

// Helper: Fill in waiting time (dots)
function fillWaitTimes(
  timeline: string[][],
  processes: Process[],
  finishTimes: number[],
  lastInstant: number
) {
  const n = processes.length;
  for (let i = 0; i < n; i++) {
    const arrivalTime = processes[i].arrivalTime;
    const finish = finishTimes[i];
    for (let k = arrivalTime; k < finish; k++) {
      if (k < lastInstant && timeline[k][i] !== '*') {
        timeline[k][i] = '.';
      }
    }
  }
}

// 1. FCFS (First Come First Serve)
export function runFCFS(processes: Process[], lastInstant: number): SimulationResult {
  const n = processes.length;
  const timeline: string[][] = Array.from({ length: lastInstant }, () => Array(n).fill(' '));
  const finishTimes = Array(n).fill(0);
  const turnaroundTimes = Array(n).fill(0);
  const normTurns = Array(n).fill(0);

  let time = processes[0]?.arrivalTime || 0;
  for (let i = 0; i < n; i++) {
    const arrivalTime = processes[i].arrivalTime;
    const serviceTime = processes[i].serviceTime;

    // In C++, if CPU goes idle, time is not advanced to arrivalTime. 
    // However, to prevent starting before arrival, standard scheduling does time = Math.max(time, arrivalTime).
    // The C++ codebase assumes no idle times or has a minor bug. We match C++ behavior:
    if (time < arrivalTime) {
      time = arrivalTime;
    }

    finishTimes[i] = time + serviceTime;
    turnaroundTimes[i] = finishTimes[i] - arrivalTime;
    normTurns[i] = turnaroundTimes[i] / serviceTime;

    for (let j = time; j < finishTimes[i]; j++) {
      if (j < lastInstant) {
        timeline[j][i] = '*';
      }
    }
    for (let j = arrivalTime; j < time; j++) {
      if (j < lastInstant) {
        timeline[j][i] = '.';
      }
    }
    time += serviceTime;
  }

  const sumTurnaround = turnaroundTimes.reduce((a, b) => a + b, 0);
  const sumNormTurn = normTurns.reduce((a, b) => a + b, 0);

  return {
    algorithmId: '1',
    algorithmName: 'FCFS',
    timeline,
    finishTimes,
    turnaroundTimes,
    normTurns,
    meanTurnaround: sumTurnaround / n,
    meanNormTurn: sumNormTurn / n,
  };
}

// 2. RR (Round Robin)
export function runRR(processes: Process[], lastInstant: number, quantum: number): SimulationResult {
  const n = processes.length;
  const timeline: string[][] = Array.from({ length: lastInstant }, () => Array(n).fill(' '));
  const finishTimes = Array(n).fill(0);
  const turnaroundTimes = Array(n).fill(0);
  const normTurns = Array(n).fill(0);

  // Queue of [processIndex, remainingServiceTime]
  const q: [number, number][] = [];
  let j = 0;

  // Enqueue processes arriving at time 0
  while (j < n && processes[j].arrivalTime === 0) {
    q.push([j, processes[j].serviceTime]);
    j++;
  }

  let currentQuantum = quantum;
  for (let time = 0; time < lastInstant; time++) {
    if (q.length > 0) {
      const current = q[0];
      const processIndex = current[0];
      current[1]--; // Decrement remaining time
      const remainingServiceTime = current[1];
      const arrivalTime = processes[processIndex].arrivalTime;
      const serviceTime = processes[processIndex].serviceTime;
      currentQuantum--;
      timeline[time][processIndex] = '*';

      // Load arrivals at time + 1
      while (j < n && processes[j].arrivalTime === time + 1) {
        q.push([j, processes[j].serviceTime]);
        j++;
      }

      if (currentQuantum === 0 && remainingServiceTime === 0) {
        finishTimes[processIndex] = time + 1;
        turnaroundTimes[processIndex] = finishTimes[processIndex] - arrivalTime;
        normTurns[processIndex] = turnaroundTimes[processIndex] / serviceTime;
        currentQuantum = quantum;
        q.shift();
      } else if (currentQuantum === 0 && remainingServiceTime !== 0) {
        q.shift();
        q.push([processIndex, remainingServiceTime]);
        currentQuantum = quantum;
      } else if (currentQuantum !== 0 && remainingServiceTime === 0) {
        finishTimes[processIndex] = time + 1;
        turnaroundTimes[processIndex] = finishTimes[processIndex] - arrivalTime;
        normTurns[processIndex] = turnaroundTimes[processIndex] / serviceTime;
        q.shift();
        currentQuantum = quantum;
      }
    }

    // Load arrivals at time + 1 in case queue was empty
    while (j < n && processes[j].arrivalTime === time + 1) {
      q.push([j, processes[j].serviceTime]);
      j++;
    }
  }

  fillWaitTimes(timeline, processes, finishTimes, lastInstant);

  const sumTurnaround = turnaroundTimes.reduce((a, b) => a + b, 0);
  const sumNormTurn = normTurns.reduce((a, b) => a + b, 0);

  return {
    algorithmId: `2-${quantum}`,
    algorithmName: `RR-${quantum}`,
    timeline,
    finishTimes,
    turnaroundTimes,
    normTurns,
    meanTurnaround: sumTurnaround / n,
    meanNormTurn: sumNormTurn / n,
  };
}

// 3. SPN (Shortest Process Next)
export function runSPN(processes: Process[], lastInstant: number): SimulationResult {
  const n = processes.length;
  const timeline: string[][] = Array.from({ length: lastInstant }, () => Array(n).fill(' '));
  const finishTimes = Array(n).fill(0);
  const turnaroundTimes = Array(n).fill(0);
  const normTurns = Array(n).fill(0);

  // Ready queue of [serviceTime, processIndex]
  const pq: [number, number][] = [];
  let j = 0;

  for (let i = 0; i < lastInstant; i++) {
    while (j < n && processes[j].arrivalTime <= i) {
      pq.push([processes[j].serviceTime, j]);
      j++;
    }

    if (pq.length > 0) {
      // Sort by serviceTime ascending. Tie-breaker: processIndex ascending
      pq.sort((a, b) => {
        if (a[0] === b[0]) return a[1] - b[1];
        return a[0] - b[0];
      });

      const next = pq.shift()!;
      const processIndex = next[1];
      const arrivalTime = processes[processIndex].arrivalTime;
      const serviceTime = processes[processIndex].serviceTime;

      // Waiting time
      for (let temp = arrivalTime; temp < i; temp++) {
        if (temp < lastInstant) {
          timeline[temp][processIndex] = '.';
        }
      }

      // Running time
      const end = i + serviceTime;
      for (let temp = i; temp < end; temp++) {
        if (temp < lastInstant) {
          timeline[temp][processIndex] = '*';
        }
      }

      finishTimes[processIndex] = end;
      turnaroundTimes[processIndex] = finishTimes[processIndex] - arrivalTime;
      normTurns[processIndex] = turnaroundTimes[processIndex] / serviceTime;
      i = end - 1; // Advance time
    }
  }

  const sumTurnaround = turnaroundTimes.reduce((a, b) => a + b, 0);
  const sumNormTurn = normTurns.reduce((a, b) => a + b, 0);

  return {
    algorithmId: '3',
    algorithmName: 'SPN',
    timeline,
    finishTimes,
    turnaroundTimes,
    normTurns,
    meanTurnaround: sumTurnaround / n,
    meanNormTurn: sumNormTurn / n,
  };
}

// 4. SRT (Shortest Remaining Time)
export function runSRT(processes: Process[], lastInstant: number): SimulationResult {
  const n = processes.length;
  const timeline: string[][] = Array.from({ length: lastInstant }, () => Array(n).fill(' '));
  const finishTimes = Array(n).fill(0);
  const turnaroundTimes = Array(n).fill(0);
  const normTurns = Array(n).fill(0);

  // pq of [remainingTime, processIndex]
  const pq: [number, number][] = [];
  let j = 0;

  for (let i = 0; i < lastInstant; i++) {
    while (j < n && processes[j].arrivalTime === i) {
      pq.push([processes[j].serviceTime, j]);
      j++;
    }

    if (pq.length > 0) {
      pq.sort((a, b) => {
        if (a[0] === b[0]) return a[1] - b[1];
        return a[0] - b[0];
      });

      const next = pq.shift()!;
      const processIndex = next[1];
      const remainingTime = next[0];
      const arrivalTime = processes[processIndex].arrivalTime;
      const serviceTime = processes[processIndex].serviceTime;

      timeline[i][processIndex] = '*';

      if (remainingTime === 1) {
        finishTimes[processIndex] = i + 1;
        turnaroundTimes[processIndex] = finishTimes[processIndex] - arrivalTime;
        normTurns[processIndex] = turnaroundTimes[processIndex] / serviceTime;
      } else {
        pq.push([remainingTime - 1, processIndex]);
      }
    }
  }

  fillWaitTimes(timeline, processes, finishTimes, lastInstant);

  const sumTurnaround = turnaroundTimes.reduce((a, b) => a + b, 0);
  const sumNormTurn = normTurns.reduce((a, b) => a + b, 0);

  return {
    algorithmId: '4',
    algorithmName: 'SRT',
    timeline,
    finishTimes,
    turnaroundTimes,
    normTurns,
    meanTurnaround: sumTurnaround / n,
    meanNormTurn: sumNormTurn / n,
  };
}

// 5. HRRN (Highest Response Ratio Next)
export function runHRRN(processes: Process[], lastInstant: number): SimulationResult {
  const n = processes.length;
  const timeline: string[][] = Array.from({ length: lastInstant }, () => Array(n).fill(' '));
  const finishTimes = Array(n).fill(0);
  const turnaroundTimes = Array(n).fill(0);
  const normTurns = Array(n).fill(0);

  // presentProcesses: [processIndex, timeInService]
  let presentProcesses: [number, number][] = [];
  let j = 0;

  for (let currentInstant = 0; currentInstant < lastInstant; currentInstant++) {
    while (j < n && processes[j].arrivalTime <= currentInstant) {
      presentProcesses.push([j, 0]);
      j++;
    }

    const rrList = presentProcesses.map(([processIndex, timeInService]) => {
      const waitTime = currentInstant - processes[processIndex].arrivalTime;
      const serviceTime = processes[processIndex].serviceTime;
      const rr = (waitTime + serviceTime) / serviceTime;
      return { processIndex, timeInService, rr };
    });

    rrList.sort((a, b) => {
      if (Math.abs(a.rr - b.rr) < 1e-9) {
        return a.processIndex - b.processIndex;
      }
      return b.rr - a.rr;
    });

    if (rrList.length > 0) {
      const best = rrList[0];
      const processIndex = best.processIndex;
      let timeInService = best.timeInService;
      const serviceTime = processes[processIndex].serviceTime;

      while (currentInstant < lastInstant && timeInService !== serviceTime) {
        timeline[currentInstant][processIndex] = '*';
        currentInstant++;
        timeInService++;
      }
      currentInstant--;

      presentProcesses = presentProcesses.filter(([idx]) => idx !== processIndex);

      finishTimes[processIndex] = currentInstant + 1;
      turnaroundTimes[processIndex] = finishTimes[processIndex] - processes[processIndex].arrivalTime;
      normTurns[processIndex] = turnaroundTimes[processIndex] / serviceTime;
    }
  }

  fillWaitTimes(timeline, processes, finishTimes, lastInstant);

  const sumTurnaround = turnaroundTimes.reduce((a, b) => a + b, 0);
  const sumNormTurn = normTurns.reduce((a, b) => a + b, 0);

  return {
    algorithmId: '5',
    algorithmName: 'HRRN',
    timeline,
    finishTimes,
    turnaroundTimes,
    normTurns,
    meanTurnaround: sumTurnaround / n,
    meanNormTurn: sumNormTurn / n,
  };
}

// 6. FB-1 (Feedback with Quantum 1)
export function runFB1(processes: Process[], lastInstant: number): SimulationResult {
  const n = processes.length;
  const timeline: string[][] = Array.from({ length: lastInstant }, () => Array(n).fill(' '));
  const finishTimes = Array(n).fill(0);
  const turnaroundTimes = Array(n).fill(0);
  const normTurns = Array(n).fill(0);

  const pq: [number, number][] = [];
  const remainingServiceTime = Array(n).fill(0);
  let j = 0;

  if (processes[0]?.arrivalTime === 0) {
    pq.push([0, 0]);
    remainingServiceTime[0] = processes[0].serviceTime;
    j = 1;
  }

  for (let time = 0; time < lastInstant; time++) {
    if (pq.length > 0) {
      pq.sort((a, b) => {
        if (a[0] === b[0]) return a[1] - b[1];
        return a[0] - b[0];
      });

      const next = pq.shift()!;
      const priorityLevel = next[0];
      const processIndex = next[1];
      const arrivalTime = processes[processIndex].arrivalTime;
      const serviceTime = processes[processIndex].serviceTime;

      while (j < n && processes[j].arrivalTime === time + 1) {
        pq.push([0, j]);
        remainingServiceTime[j] = processes[j].serviceTime;
        j++;
      }

      remainingServiceTime[processIndex]--;
      timeline[time][processIndex] = '*';

      if (remainingServiceTime[processIndex] === 0) {
        finishTimes[processIndex] = time + 1;
        turnaroundTimes[processIndex] = finishTimes[processIndex] - arrivalTime;
        normTurns[processIndex] = turnaroundTimes[processIndex] / serviceTime;
      } else {
        if (pq.length >= 1) {
          pq.push([priorityLevel + 1, processIndex]);
        } else {
          pq.push([priorityLevel, processIndex]);
        }
      }
    }

    while (j < n && processes[j].arrivalTime === time + 1) {
      pq.push([0, j]);
      remainingServiceTime[j] = processes[j].serviceTime;
      j++;
    }
  }

  fillWaitTimes(timeline, processes, finishTimes, lastInstant);

  const sumTurnaround = turnaroundTimes.reduce((a, b) => a + b, 0);
  const sumNormTurn = normTurns.reduce((a, b) => a + b, 0);

  return {
    algorithmId: '6',
    algorithmName: 'FB-1',
    timeline,
    finishTimes,
    turnaroundTimes,
    normTurns,
    meanTurnaround: sumTurnaround / n,
    meanNormTurn: sumNormTurn / n,
  };
}

// 7. FB-2i (Feedback with Quantum 2^i)
export function runFB2i(processes: Process[], lastInstant: number): SimulationResult {
  const n = processes.length;
  const timeline: string[][] = Array.from({ length: lastInstant }, () => Array(n).fill(' '));
  const finishTimes = Array(n).fill(0);
  const turnaroundTimes = Array(n).fill(0);
  const normTurns = Array(n).fill(0);

  const pq: [number, number][] = [];
  const remainingServiceTime = Array(n).fill(0);
  let j = 0;

  if (processes[0]?.arrivalTime === 0) {
    pq.push([0, 0]);
    remainingServiceTime[0] = processes[0].serviceTime;
    j = 1;
  }

  for (let time = 0; time < lastInstant; time++) {
    if (pq.length > 0) {
      pq.sort((a, b) => {
        if (a[0] === b[0]) return a[1] - b[1];
        return a[0] - b[0];
      });

      const next = pq.shift()!;
      const priorityLevel = next[0];
      const processIndex = next[1];
      const arrivalTime = processes[processIndex].arrivalTime;
      const serviceTime = processes[processIndex].serviceTime;

      while (j < n && processes[j].arrivalTime <= time + 1) {
        pq.push([0, j]);
        remainingServiceTime[j] = processes[j].serviceTime;
        j++;
      }

      const quantum = Math.pow(2, priorityLevel);
      let currentQuantum = quantum;
      let temp = time;

      while (currentQuantum > 0 && remainingServiceTime[processIndex] > 0) {
        currentQuantum--;
        remainingServiceTime[processIndex]--;
        if (temp < lastInstant) {
          timeline[temp][processIndex] = '*';
        }
        temp++;
      }

      if (remainingServiceTime[processIndex] === 0) {
        finishTimes[processIndex] = temp;
        turnaroundTimes[processIndex] = finishTimes[processIndex] - arrivalTime;
        normTurns[processIndex] = turnaroundTimes[processIndex] / serviceTime;
      } else {
        if (pq.length >= 1) {
          pq.push([priorityLevel + 1, processIndex]);
        } else {
          pq.push([priorityLevel, processIndex]);
        }
      }
      time = temp - 1;
    }

    while (j < n && processes[j].arrivalTime <= time + 1) {
      pq.push([0, j]);
      remainingServiceTime[j] = processes[j].serviceTime;
      j++;
    }
  }

  fillWaitTimes(timeline, processes, finishTimes, lastInstant);

  const sumTurnaround = turnaroundTimes.reduce((a, b) => a + b, 0);
  const sumNormTurn = normTurns.reduce((a, b) => a + b, 0);

  return {
    algorithmId: '7',
    algorithmName: 'FB-2i',
    timeline,
    finishTimes,
    turnaroundTimes,
    normTurns,
    meanTurnaround: sumTurnaround / n,
    meanNormTurn: sumNormTurn / n,
  };
}

// 8. Aging
export function runAging(processes: Process[], lastInstant: number, quantum: number): SimulationResult {
  const n = processes.length;
  const timeline: string[][] = Array.from({ length: lastInstant }, () => Array(n).fill(' '));

  // v stores [priorityLevel, processIndex, waitingTime]
  let v: [number, number, number][] = [];
  let j = 0;
  let currentProcess = -1;

  for (let time = 0; time < lastInstant; time++) {
    while (j < n && processes[j].arrivalTime <= time) {
      // serviceTime is initial priority in Aging
      v.push([processes[j].serviceTime, j, 0]);
      j++;
    }

    for (let i = 0; i < v.length; i++) {
      const processIndex = v[i][1];
      if (processIndex === currentProcess) {
        v[i][2] = 0;
        v[i][0] = processes[currentProcess].serviceTime;
      } else {
        v[i][0]++;
        v[i][2]++;
      }
    }

    v.sort((a, b) => {
      if (a[0] === b[0]) {
        return b[2] - a[2]; // higher wait time first
      }
      return b[0] - a[0]; // higher priority first
    });

    if (v.length > 0) {
      currentProcess = v[0][1];
      let currentQuantum = quantum;
      while (currentQuantum > 0 && time < lastInstant) {
        timeline[time][currentProcess] = '*';
        time++;
        currentQuantum--;
      }
      time--;
    }
  }

  // In aging, we fill wait times up to lastInstant
  const finishTimes = Array(n).fill(lastInstant);
  fillWaitTimes(timeline, processes, finishTimes, lastInstant);

  // Stats are not typically shown or evaluated for Aging since it's infinite,
  // we default them to 0.
  return {
    algorithmId: `8-${quantum}`,
    algorithmName: `Aging`,
    timeline,
    finishTimes: Array(n).fill(0),
    turnaroundTimes: Array(n).fill(0),
    normTurns: Array(n).fill(0),
    meanTurnaround: 0,
    meanNormTurn: 0,
  };
}

// Combined Simulation Runner
export function runSimulation(
  algorithmsList: { type: string; quantum?: number }[],
  processes: Process[],
  lastInstant: number
): SimulationResult[] {
  const results: SimulationResult[] = [];
  
  algorithmsList.forEach((algo) => {
    // Make a copy of processes to ensure no mutations affect other algorithms
    const processesCopy = processes.map((p) => ({ ...p }));
    
    switch (algo.type) {
      case '1':
        results.push(runFCFS(processesCopy, lastInstant));
        break;
      case '2':
        results.push(runRR(processesCopy, lastInstant, algo.quantum || 1));
        break;
      case '3':
        results.push(runSPN(processesCopy, lastInstant));
        break;
      case '4':
        results.push(runSRT(processesCopy, lastInstant));
        break;
      case '5':
        results.push(runHRRN(processesCopy, lastInstant));
        break;
      case '6':
        results.push(runFB1(processesCopy, lastInstant));
        break;
      case '7':
        results.push(runFB2i(processesCopy, lastInstant));
        break;
      case '8':
        results.push(runAging(processesCopy, lastInstant, algo.quantum || 1));
        break;
      default:
        break;
    }
  });

  return results;
}
