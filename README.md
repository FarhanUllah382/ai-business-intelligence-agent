<div align="center">

<img src="https://img.shields.io/badge/AI-Intelligence%20Agent-6366f1?style=for-the-badge&logo=openai&logoColor=white" alt="AI Intelligence Agent" height="40"/>

# AI Business Intelligence Agent

**A production-ready multi-agent AI system that generates comprehensive business intelligence reports — powered by CrewAI, LangGraph, and your choice of LLM.**

[![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![LangGraph](https://img.shields.io/badge/LangGraph-0.1-FF6B6B?style=flat-square)](https://langchain-ai.github.io/langgraph/)
[![CrewAI](https://img.shields.io/badge/CrewAI-0.51-FF4500?style=flat-square)](https://crewai.com)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker&logoColor=white)](https://docker.com)
[![Render](https://img.shields.io/badge/Deploy-Render-46E3B7?style=flat-square&logo=render&logoColor=white)](https://render.com)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)

[Live Demo](https://ai-intelligence-agent.onrender.com) · [API Docs](https://ai-intelligence-agent-api.onrender.com/docs) · [Report a Bug](issues) · [Request a Feature](issues)

</div>

---

<div align="center">

| [🧠 Overview](#-overview) | [🤖 Agent Pipeline](#-agent-pipeline) | [🛠 Tech Stack](#-tech-stack) | [✨ Features](#-features) |
|:---:|:---:|:---:|:---:|
| [📁 Project Structure](#-project-structure) | [🚀 Getting Started](#-getting-started) | [🔑 Environment Variables](#-environment-variables) | [📡 API Reference](#-api-reference) |
| [☁️ Deploy to Render](#-deploy-to-render) | [📄 Report Types](#-report-types) | [🤝 Contributing](#-contributing) | [📝 License](#-license) |

</div>

---

## 🧠 Overview

AI Business Intelligence Agent is a **full-stack, multi-agent system** that takes a company name, market, or topic as input and produces a structured intelligence report — complete with executive summary, key insights, sentiment scoring, and source citations.

Under the hood, five specialized AI agents collaborate in a sequential LangGraph pipeline, each with a distinct role. The result is a report that would typically take hours of manual research, delivered in minutes.

> Built for analysts, founders, investors, and product teams who need fast, structured, AI-driven intelligence on any subject.

---

## 🤖 Agent Pipeline

Five specialized agents run sequentially via **LangGraph**, each handing off enriched state to the next:

```
Query Input
    │
    ▼
┌─────────────────────┐
│  1. Research        │  ← Searches the web, gathers raw data & sources
│     Specialist      │
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│  2. Business        │  ← Analyzes data, identifies patterns & opportunities
│     Analyst         │
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│  3. Report          │  ← Synthesizes findings into a structured draft
│     Writer          │
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│  4. Quality         │  ← Reviews for accuracy, depth & coherence
│     Reviewer        │
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│  5. Formatter       │  ← Structures final output with metadata & scores
└────────┬────────────┘
         │
         ▼
  Final Report Output
  (Markdown + Structured JSON)
```

Each agent is powered by **CrewAI** and orchestrated by **LangGraph**, with real-time progress tracking streamed to the frontend via polling.

---

## 🛠 Tech Stack

### Backend
| Layer | Technology |
|---|---|
| Framework | [FastAPI](https://fastapi.tiangolo.com) |
| Agent Framework | [CrewAI](https://crewai.com) |
| Workflow Orchestration | [LangGraph](https://langchain-ai.github.io/langgraph/) |
| LLM Providers | [OpenAI GPT-4o](https://openai.com) · [Anthropic Claude](https://anthropic.com) |
| Vector Store | [ChromaDB](https://www.trychroma.com/) |
| Web Search | [DuckDuckGo Search](https://pypi.org/project/duckduckgo-search/) |
| Server | [Uvicorn](https://www.uvicorn.org/) |

### Frontend
| Layer | Technology |
|---|---|
| Framework | [React 18](https://react.dev) |
| Charts | [Recharts](https://recharts.org) |
| Animations | [Framer Motion](https://www.framer.com/motion/) |
| Icons | [Lucide React](https://lucide.dev) |
| HTTP Client | [Axios](https://axios-http.com) |
| Markdown Rendering | [React Markdown](https://remarkjs.github.io/react-markdown/) |

### Infrastructure
| Layer | Technology |
|---|---|
| Containerization | Docker + Docker Compose |
| Cloud Deployment | [Render](https://render.com) |
| Reverse Proxy | Nginx |

---

## ✨ Features

- **🔬 5-Agent Pipeline** — Researcher → Analyst → Writer → Critic → Formatter, each with a dedicated role
- **⚡ Async Job Queue** — Submit a job and poll for real-time progress; non-blocking by design
- **🤖 Dual LLM Support** — Switch between OpenAI GPT-4o and Anthropic Claude per request
- **📊 Structured Output** — Every report includes sentiment score, confidence score, key insights, and source citations
- **📄 5 Report Types** — Company, Market, Technology, Competitor, and Custom analysis
- **🌐 Live Web Search** — Agents search DuckDuckGo for up-to-date information at runtime
- **📈 Metrics Dashboard** — Visual breakdown of agent performance, duration, and pipeline health
- **🐳 Docker Ready** — Single `docker compose up` gets you fully running locally
- **☁️ One-Click Deploy** — `render.yaml` included for zero-config Render deployment
- **📚 Auto API Docs** — Swagger UI and ReDoc generated automatically via FastAPI

---

## 📁 Project Structure

```
ai-intelligence-agent/
│
├── backend/                        # FastAPI application
│   ├── agents/                     # CrewAI agent definitions
│   │   ├── researcher.py           # Web research specialist
│   │   ├── analyst.py              # Business analyst
│   │   ├── writer.py               # Report writer
│   │   ├── critic.py               # Quality reviewer
│   │   └── formatter.py            # Output formatter
│   ├── core/                       # Application core
│   │   ├── config.py               # Settings & env vars
│   │   ├── models.py               # Pydantic schemas
│   │   ├── workflow.py             # LangGraph pipeline
│   │   ├── job_manager.py          # Async job handling
│   │   └── llm_factory.py          # LLM provider abstraction
│   ├── main.py                     # FastAPI app & routes
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
│
├── frontend/                       # React application
│   ├── src/
│   │   ├── components/
│   │   │   ├── AgentPipeline.jsx   # Real-time agent progress view
│   │   │   └── MetricsDashboard.jsx
│   │   ├── pages/
│   │   │   └── App.jsx
│   │   ├── hooks/
│   │   │   └── useJobPoller.js     # Polling hook for job status
│   │   └── utils/
│   │       └── api.js
│   ├── public/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── docker-compose.yml              # Local multi-service setup
├── render.yaml                     # Render deployment config
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Python** 3.11+
- **Node.js** 18+
- **Docker** (optional, for containerized setup)
- An **OpenAI** or **Anthropic** API key (at least one required)

---

### Local Development

#### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/ai-intelligence-agent.git
cd ai-intelligence-agent
```

#### 2. Set up the Backend

```bash
cd backend

# Create and activate a virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
# Open .env and add your API keys (see Environment Variables below)

# Start the backend server
uvicorn main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`  
Swagger docs at `http://localhost:8000/docs`

#### 3. Set up the Frontend

```bash
# In a new terminal, from the project root
cd frontend

npm install
npm start
```

The frontend will be available at `http://localhost:3000`

---

### Docker Deployment

Run the entire stack with a single command:

```bash
# From the project root
cp backend/.env.example backend/.env
# Edit backend/.env and add your API keys

docker compose up --build
```

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| Swagger Docs | http://localhost:8000/docs |

To stop:
```bash
docker compose down
```

---

## 🔑 Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in the values:

```env
# LLM API Keys (at least one required)
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...

# App Configuration
APP_ENV=development           # development | production
APP_PORT=8000
CORS_ORIGINS=http://localhost:3000

# Model Selection
DEFAULT_LLM=openai            # openai | anthropic
OPENAI_MODEL=gpt-4o
ANTHROPIC_MODEL=claude-sonnet-4-6

# ChromaDB Vector Store
CHROMA_PERSIST_DIR=./chroma_db
```

> **Note:** You only need one API key — the app works with either OpenAI or Anthropic. Having both enables you to switch providers per request.

---

## 📡 API Reference

### Start an Analysis Job

```http
POST /analyze
Content-Type: application/json

{
  "query": "Tesla Q2 2025 performance",
  "report_type": "company",
  "llm_provider": "openai",
  "max_search_results": 5
}
```

**Response:**
```json
{
  "job_id": "abc-123",
  "status": "started",
  "message": "Analysis pipeline initiated. 5 agents are now working.",
  "poll_url": "/jobs/abc-123/status",
  "result_url": "/jobs/abc-123"
}
```

---

### Poll Job Status

```http
GET /jobs/{job_id}/status
```

**Response:**
```json
{
  "job_id": "abc-123",
  "status": "running",
  "progress": 50,
  "current_agent": "Report Writer",
  "agent_results": [...]
}
```

---

### Get Completed Report

```http
GET /jobs/{job_id}
```

**Response:**
```json
{
  "job_id": "abc-123",
  "status": "completed",
  "final_report": "# Tesla Q2 2025 Analysis\n...",
  "executive_summary": "...",
  "key_insights": ["...", "..."],
  "sentiment_score": 0.72,
  "confidence_score": 0.85,
  "sources": ["https://..."],
  "total_duration_seconds": 47.3
}
```

### Other Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | API info & agent list |
| `GET` | `/health` | Health check + active LLM providers |
| `GET` | `/jobs` | List all jobs |
| `DELETE` | `/jobs/{job_id}` | Delete a job |

> Full interactive documentation: **`/docs`** (Swagger) or **`/redoc`** (ReDoc)

---

## ☁️ Deploy to Render

This project includes a `render.yaml` for zero-config deployment to [Render](https://render.com).

#### Steps

1. **Fork** this repository to your GitHub account

2. **Create a new Render account** (or log in) at [render.com](https://render.com)

3. Click **"New"** → **"Blueprint"** and connect your forked repository

4. Render will detect `render.yaml` and automatically create:
   - `ai-intelligence-agent-api` — Backend (Python/FastAPI)
   - `ai-intelligence-agent` — Frontend (Node/React)

5. **Add your secret environment variables** in the Render dashboard:
   - `OPENAI_API_KEY`
   - `ANTHROPIC_API_KEY`

6. Click **"Apply"** — both services will build and deploy automatically

> **Live URLs after deploy:**
> - Frontend: `https://ai-intelligence-agent.onrender.com`
> - Backend API: `https://ai-intelligence-agent-api.onrender.com`
> - API Docs: `https://ai-intelligence-agent-api.onrender.com/docs`

---

## 📄 Report Types

| Type | Key | Best For |
|---|---|---|
| Company Analysis | `company` | Deep-dive on a specific company |
| Market Analysis | `market` | Industry trends, market sizing |
| Technology Analysis | `technology` | Tech landscape, tooling comparisons |
| Competitor Analysis | `competitor` | Side-by-side competitive intelligence |
| Custom | `custom` | Any open-ended research query |

---

## 🤝 Contributing

Contributions are welcome! Here's how to get started:

```bash
# 1. Fork the repository
# 2. Create a feature branch
git checkout -b feature/your-feature-name

# 3. Make your changes and commit
git commit -m "feat: add your feature"

# 4. Push and open a Pull Request
git push origin feature/your-feature-name
```

Please open an issue first to discuss major changes.

---

## 📝 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

Built with ❤️ using [CrewAI](https://crewai.com), [LangGraph](https://langchain-ai.github.io/langgraph/), [FastAPI](https://fastapi.tiangolo.com), and [React](https://react.dev)

⭐ **Star this repo if you find it useful!**

</div>

