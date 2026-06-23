# 🧠 AI Business Intelligence Agent

> A production-grade multi-agent AI system that generates comprehensive business intelligence reports using **CrewAI**, **LangGraph**, **OpenAI GPT-4o**, and **Anthropic Claude**.

![Tech Stack](https://img.shields.io/badge/CrewAI-Multi--Agent-blue) ![LangGraph](https://img.shields.io/badge/LangGraph-Workflow-purple) ![FastAPI](https://img.shields.io/badge/FastAPI-Backend-green) ![React](https://img.shields.io/badge/React-Frontend-cyan)

---

## 🏗️ Architecture

```
User Query
    │
    ▼
┌─────────────────────────────────────────────────┐
│              LangGraph Orchestrator              │
│                                                 │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐  │
│  │  Agent 1 │───▶│  Agent 2 │───▶│  Agent 3 │  │
│  │Researcher│    │ Analyst  │    │  Writer  │  │
│  └──────────┘    └──────────┘    └──────────┘  │
│                                       │         │
│                  ┌──────────┐    ┌──────────┐  │
│                  │  Agent 5 │◀───│  Agent 4 │  │
│                  │Formatter │    │  Critic  │  │
│                  └──────────┘    └──────────┘  │
└─────────────────────────────────────────────────┘
    │
    ▼
Professional Intelligence Report + Structured Analytics
```

## 🤖 Agent Roles

| Agent | Role | Responsibility |
|-------|------|---------------|
| 🔍 Research Specialist | Data Collection | Web search, fact gathering, source collection |
| 📊 Business Analyst | Pattern Recognition | SWOT, trends, sentiment scoring, risk assessment |
| ✍️ Report Writer | Content Creation | Professional report drafting |
| 🔎 Quality Reviewer | Critical Review | Accuracy checks, gap filling, quality enhancement |
| ⚡ Formatter | Output Structuring | Data extraction, JSON structuring, final polish |

## 🛠️ Tech Stack

**Backend:**
- FastAPI — REST API with async support
- CrewAI — Multi-agent orchestration
- LangGraph — Stateful workflow management
- LangChain — LLM abstraction layer
- OpenAI GPT-4o + Anthropic Claude — LLM providers
- DuckDuckGo Search — Web research tool
- ChromaDB — Vector storage
- Python 3.11

**Frontend:**
- React 18 — UI framework
- Recharts — Analytics charts
- React Markdown — Report rendering
- Axios — API client

**DevOps:**
- Docker + Docker Compose
- Render.com deployment
- GitHub CI/CD ready

---

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 20+
- OpenAI API key and/or Anthropic API key

### 1. Clone & Setup Backend

```bash
cd backend
cp .env.example .env
# Add your API keys to .env

pip install -r requirements.txt
python main.py
```

Backend runs at: http://localhost:8000
API Docs at: http://localhost:8000/docs

### 2. Setup Frontend

```bash
cd frontend
npm install
npm start
```

Frontend runs at: http://localhost:3000

### 3. Docker (Full Stack)

```bash
# Add API keys to .env in root
cp backend/.env.example .env

docker-compose up --build
```

---

## 📡 API Reference

### Start Analysis
```http
POST /analyze
Content-Type: application/json

{
  "query": "OpenAI company analysis",
  "report_type": "company",
  "llm_provider": "openai",
  "max_search_results": 5
}
```

Response:
```json
{
  "job_id": "uuid-here",
  "status": "started",
  "poll_url": "/jobs/{job_id}/status"
}
```

### Poll Status
```http
GET /jobs/{job_id}/status
```

### Get Result
```http
GET /jobs/{job_id}
```

---

## 🌐 Deploy to Render

1. Push to GitHub
2. Connect repo to Render
3. The `render.yaml` handles the rest
4. Add environment variables (API keys) in Render dashboard

---

## 📊 Report Types

| Type | Use Case |
|------|----------|
| `company` | Company analysis, financials, strategy |
| `market` | Market size, trends, growth drivers |
| `technology` | Tech assessment, adoption, comparison |
| `competitor` | Competitive positioning, differentiation |
| `custom` | Any custom analysis query |

---

## 🎯 Features

- ✅ 5 specialized AI agents working in pipeline
- ✅ Real-time progress tracking per agent
- ✅ Sentiment scoring (0-10)
- ✅ Confidence scoring (0-100)
- ✅ SWOT analysis
- ✅ Risk assessment
- ✅ Strategic recommendations
- ✅ Downloadable markdown reports
- ✅ Analytics dashboard with charts
- ✅ Dual LLM support (OpenAI + Anthropic)
- ✅ Async job processing
- ✅ Docker deployment ready
- ✅ Render.com deployment config

---

## 👨‍💻 Author

**Farhan Ullah**  
AI Engineer | GIKI-SkyLabs Advanced AI Bootcamp 2026  
Built with CrewAI, LangGraph, FastAPI, and React
