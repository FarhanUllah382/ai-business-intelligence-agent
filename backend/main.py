from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import logging
import asyncio
from datetime import datetime

from core.config import settings
from core.models import (
    AnalysisRequest,
    AnalysisResponse,
    JobStatus,
    HealthResponse,
)
from core.job_manager import (
    create_job,
    get_job,
    get_job_status,
    get_all_jobs,
    run_analysis_job,
)

# ── Logging ──────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)

# ── App ───────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="AI Business Intelligence Agent",
    description=(
        "Multi-agent AI system powered by CrewAI + LangGraph. "
        "Generates comprehensive business intelligence reports using "
        "5 specialized AI agents: Researcher, Analyst, Writer, Critic, and Formatter."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/", tags=["Root"])
async def root():
    return {
        "name": "AI Business Intelligence Agent API",
        "version": "1.0.0",
        "status": "operational",
        "docs": "/docs",
        "agents": [
            "Research Specialist",
            "Business Analyst",
            "Report Writer",
            "Quality Reviewer",
            "Formatter",
        ],
    }


@app.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check():
    providers = []
    if settings.openai_api_key:
        providers.append("openai")
    if settings.anthropic_api_key:
        providers.append("anthropic")

    return HealthResponse(
        status="healthy",
        version="1.0.0",
        llm_providers=providers,
    )


@app.post("/analyze", response_model=dict, tags=["Analysis"])
async def start_analysis(
    request: AnalysisRequest,
    background_tasks: BackgroundTasks,
):
    """
    Start a new multi-agent analysis job.
    Returns a job_id immediately. Poll /jobs/{job_id}/status for progress.
    """
    job_id = create_job(request.query, request.report_type)

    background_tasks.add_task(
        run_analysis_job,
        job_id=job_id,
        query=request.query,
        report_type=request.report_type.value,
        llm_provider=request.llm_provider.value,
        max_search_results=request.max_search_results,
    )

    logger.info(f"Analysis job {job_id} started for: {request.query}")

    return {
        "job_id": job_id,
        "status": "started",
        "message": "Analysis pipeline initiated. 5 agents are now working.",
        "poll_url": f"/jobs/{job_id}/status",
        "result_url": f"/jobs/{job_id}",
    }


@app.get("/jobs/{job_id}/status", response_model=JobStatus, tags=["Jobs"])
async def get_status(job_id: str):
    """Poll this endpoint to get real-time progress of an analysis job."""
    status = get_job_status(job_id)
    if not status:
        raise HTTPException(status_code=404, detail=f"Job {job_id} not found")
    return status


@app.get("/jobs/{job_id}", response_model=AnalysisResponse, tags=["Jobs"])
async def get_result(job_id: str):
    """Get the full result of a completed analysis job."""
    job = get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail=f"Job {job_id} not found")
    if job.status == "pending" or job.status == "running":
        raise HTTPException(
            status_code=202,
            detail=f"Job is still {job.status}. Poll /jobs/{job_id}/status for progress.",
        )
    return job


@app.get("/jobs", tags=["Jobs"])
async def list_jobs():
    """List all analysis jobs."""
    return {"jobs": get_all_jobs(), "total": len(get_all_jobs())}


@app.delete("/jobs/{job_id}", tags=["Jobs"])
async def delete_job(job_id: str):
    """Delete a job from history."""
    from core.job_manager import _jobs, _job_status
    if job_id not in _jobs:
        raise HTTPException(status_code=404, detail=f"Job {job_id} not found")
    del _jobs[job_id]
    del _job_status[job_id]
    return {"message": f"Job {job_id} deleted successfully"}


# ── Entry Point ───────────────────────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=settings.app_port,
        reload=settings.app_env == "development",
        log_level="info",
    )
