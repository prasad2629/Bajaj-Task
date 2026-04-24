# SRM Full Stack Challenge - Graph Dashboard

A full-stack application for processing and visualizing hierarchical graph structures based on directed edges. This project consists of a Node.js/Express backend algorithm and a responsive React/Tailwind frontend dashboard.

## Tech Stack
- **Backend**: Node.js, Express, Cors
- **Frontend**: React (Vite), Tailwind CSS, Axios, Lucide React (Icons)

## Algorithm & Logic Overview

The backend `/bfhl` endpoint processes an array of strings representing directed edges (e.g., `["A->B", "C->D"]`) through the following logic:

### 1. The "First Parent Wins" Rule
During graph construction, each node is limited to a single parent. When iterating through the edges, if a target node already has an assigned parent, any subsequent edges pointing to that node are ignored. This strictly enforces a branching hierarchical tree structure and prevents cross-parent merging.

### 2. Connected Component Isolation (Clustering)
The graph data is first aggregated into weakly connected components. This allows the system to process completely disconnected networks simultaneously without traversing unrelated nodes.

### 3. Cycle Detection
Every component is scanned via Depth First Search (DFS). If a cycle is detected (e.g., `A->B`, `B->C`, `C->A`), the algorithm immediately flags `has_cycle: true` for that specific cluster. Cyclic groups omit depth calculations entirely as their hierarchical progression is invalid.

### 4. Tie-Breakers & Depth Evaluation
For non-cyclic trees, the algorithm calculates the maximum `depth` by finding the longest path from the root. To determine the "Largest Tree Root", it compares the maximum depth of all trees. If two trees share the same depth, a lexicographical (alphabetical) tie-breaker resolves the winner.

---

## How to Run Locally

### Prerequisites
- Node.js (v18+ recommended)
- npm or yarn

### 1. Start the Backend API
The backend runs on port `5000`.
```bash
# From the root directory (Bajaj Task)
npm install
node index.js
```

### 2. Configure Environment Variables (Frontend)
Inside the `frontend` directory, copy `.env.example` to `.env` to set your API URL (especially useful for production).
```bash
cp .env.example .env
```

### 3. Start the Frontend Dashboard
The frontend runs using Vite, typically on `localhost:5173`.
```bash
# From the frontend directory (Bajaj Task/frontend)
cd frontend
npm install
npm run dev
```

### 4. Usage
- Open your browser to the URL provided by Vite (e.g., `http://localhost:5173`).
- Enter a valid JSON payload in the input box:
```json
{
  "data": ["A->B", "B->C", "C->D", "A->B", "X->Y", "E-F"]
}
```
- Click **Submit Payload** to view the structured Hierarchy Viewer, Summary metrics, and logged anomalies.
