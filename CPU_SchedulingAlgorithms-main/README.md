# 🧮 CPU Scheduling Algorithms

An implementation of various **CPU Scheduling Algorithms** in **C++**.
The project demonstrates how different scheduling strategies affect process execution and CPU utilization.

---

## 📖 Table of Contents

* [Overview](#overview)
* [Algorithms Implemented](#algorithms-implemented)
* [Installation & Setup](#installation--setup)
  * [For Windows](#for-windows)
  * [For Linux](#for-linux)
* [Input Format](#input-format)
* [Contributors](#contributors)


---

## Overview

This project simulates multiple **CPU Scheduling Algorithms**, showing how processes are scheduled, executed, and completed based on various strategies.
It can operate in two modes:

* **Trace Mode** – Displays step-by-step scheduling.
* **Stats Mode** – Summarizes performance metrics such as waiting and turnaround time.

---

## Algorithms Implemented

### 1. **First Come First Serve (FCFS)**

Non-preemptive algorithm that executes processes in the order they arrive.
Simple but can cause long waiting times for shorter jobs.

---

### 2. **Round Robin (RR)**

Preemptive scheduling using a time quantum.
Each process gets equal CPU time in a cyclic order, promoting fairness.

---

### 3. **Shortest Process Next (SPN)**

Non-preemptive algorithm selecting the process with the shortest burst time.
Efficient but may cause starvation of longer processes.

---

### 4. **Shortest Remaining Time (SRT)**

Preemptive version of SPN.
If a new process arrives with a shorter remaining time, the current process is preempted.

---

### 5. **Highest Response Ratio Next (HRRN)**

Non-preemptive algorithm using the formula:
**Response Ratio = (Waiting Time + Burst Time) / Burst Time**
Helps balance waiting and processing times to prevent starvation.

---

### 6. **Feedback (FB)**

Uses multiple priority queues.
A process moves to a lower-priority queue after consuming its time quantum.

---

### 7. **Feedback with Varying Quantum (FBV)**

Similar to FB but each queue has a **different time quantum**, making it more dynamic and efficient.

---

### 8. **Aging**

Prevents starvation by **gradually increasing the priority** of waiting processes over time.

---

## Installation & Setup

You can run this project on **Windows** or **Linux**.
Follow the steps below according to your operating system.

### For Windows

1. **Install MinGW**

   * Download: [https://www.mingw-w64.org/](https://www.mingw-w64.org/)
   * During setup, include `g++` and `make`.
   * Add the `bin` folder (e.g., `C:\mingw64\bin`) to your **PATH**.

2. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd CPU_Scheduling_Algorithms
   ```

3. **Compile the project**

   ```bash
   mingw32-make -f Makefile
   ```

   or, if there’s no Makefile:

   ```bash
   g++ -o main.exe main.cpp
   ```

4. **Run the executable**

   ```bash
   .\main.exe
   ```

---

### For Linux

1. **Install dependencies**

   ```bash
   sudo apt-get update
   sudo apt-get install g++ make
   ```

2. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd CPU_Scheduling_Algorithms
   ```

3. **Compile the project**

   ```bash
   make
   ```

4. **Run the program**

   ```bash
   ./main
   ```

---

✅ **Note:**
If your executable is placed inside a `bin/` or `build/` folder:

```bash
cd bin
./main        # Linux
.\main.exe    # Windows
```

---

## Input Format

**Line 1:** `"trace"` or `"stats"`
**Line 2:** Comma-separated list of algorithms to simulate (e.g., `1,2-4,3`)
**Line 3:** Integer – simulation end time
**Line 4:** Integer – number of processes
**Line 5+:** Process details (comma-separated)

For algorithms 1–7:

```
ProcessName, ArrivalTime, ServiceTime
```

For **Aging**:

```
ProcessName, ArrivalTime, Priority
```

Example:

```
trace
1,2-4,3
20
5
A,0,3
B,2,6
C,4,4
D,6,5
E,8,2
```

---

## Contributors

* **Pavithra** — Developer
* **Based on concepts by:** Yousef Kotp & Adham Mohammed


