# 🧮 CPU Scheduling Simulator & Visualizer

A complete suite for simulating and visualizing various **CPU Scheduling Algorithms**, consisting of a performance-oriented **C++ CLI Engine** and a premium **React + TypeScript Interactive Web Visualizer**.

DEMO : https://pavithra-devadiga.github.io/cpu-scheduling-visualizer/
---

## 📖 Table of Contents

* [Algorithms Implemented](#algorithms-implemented)
* [Interactive Web Visualizer (React)](#1-interactive-web-visualizer-react)
* [CLI Simulation Engine (C++)](#2-cli-simulation-engine-c)
* [Auto Deployment](#auto-deployment)
* [Contributors](#contributors)

---

## Algorithms Implemented

This project simulates 8 classical CPU scheduling strategies:

1. **First Come First Serve (FCFS)**
2. **Round Robin (RR)**
3. **Shortest Process Next (SPN)**
4. **Shortest Remaining Time (SRT)**
5. **Highest Response Ratio Next (HRRN)**
6. **Feedback (FB-1)** - Multi-level queue with priority quantum = 1
7. **Feedback with Varying Quantum (FB-2i)** - Multi-level queue with quantum = 2^priority
8. **Aging** - Starvation prevention via priority promotion

---

## 1. Interactive Web Visualizer (React)

Located in the [`scheduler-visualizer/`](./scheduler-visualizer) directory. This web application runs entirely in the browser, allowing you to visually manage processes and inspect performance metrics.

### Features
* **Editable Grid**: Dynamically add, edit (Name, Arrival, Service), or delete processes.
* **Gantt Chart**: Interactive visual timeline with play/pause and step-by-step playback slider.
* **Metrics Board**: Detailed statistics (Finish, Turnaround, Normalized Turnaround, Means) for selected algorithms.
* **Comparison Graphs**: Clean Recharts bar graphs comparing turnaround time efficiencies.
* **C++ Raw Console**: Automatically prints C++ CLI-matching formatted text for easy homework copy-pasting.

### Running Locally
```bash
cd scheduler-visualizer
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 2. CLI Simulation Engine (C++)

Located in the [`CPU_SchedulingAlgorithms-main/`](./CPU_SchedulingAlgorithms-main) directory. It operates in **Trace Mode** (step-by-step console outputs) and **Stats Mode** (tabular reports).

### Compilation
```bash
g++ -o main.exe main.cpp
```

### Running
```bash
.\main.exe < input.txt
```

---

## Auto Deployment

This repository is configured with a GitHub Actions workflow (`.github/workflows/deploy.yml`) to automatically compile and host the web visualizer on **GitHub Pages** on every push to the `main` branch.

---

## Contributors

* **Pavithra** — Developer
* **Based on concepts by:** Yousef Kotp & Adham Mohammed
