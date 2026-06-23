import asyncio
import uuid
from typing import Dict, Optional
from datetime import datetime
import logging

from core.models import AnalysisResponse, JobStatus, ReportType
from core.workflow import compiled_workflow

logger = logging.getLogger(__name__)

# In-memory job store (use Redis in production)
_jobs: Dict[str, AnalysisResponse] = {}
_job_status: Dict[str, JobStatus] = {}


def create_job(query: str, report_type: ReportType) -> str:
    job_id = str(uuid.uuid4())
    _jobs[job_id] = AnalysisResponse(
        job_id=job_id,
        query=query,
        report_type=report_type,
        status="pending",
    )
    _job_status[job_id] = JobStatus(
        job_id=job_id,
        status="pending",
        progress=0,
        message="Job queued",
    )
    return job_id


def get_job(job_id: str) -> Optional[AnalysisResponse]:
    return _jobs.get(job_id)


def get_job_status(job_id: str) -> Optional[JobStatus]:
    return _job_status.get(job_id)


def get_all_jobs() -> list:
    return [
        {
            "job_id": j.job_id,
            "query": j.query,
            "report_type": j.report_type,
            "status": j.status,
            "created_at": j.created_at.isoformat(),
            "completed_at": j.completed_at.isoformat() if j.completed_at else None,
        }
        for j in _jobs.values()
    ]


async def run_analysis_job(
    job_id: str,
    query: str,
    report_type: str,
    llm_provider: str,
    max_search_results: int,
):
    """Run the full multi-agent analysis pipeline asynchronously."""
    start_time = datetime.utcnow()
    logger.info(f"Starting job {job_id} for query: {query}")

    # Update status to running
    _jobs[job_id].status = "running"
    _job_status[job_id].status = "running"
    _job_status[job_id].progress = 5
    _job_status[job_id].message = "Initializing agents..."
    _job_status[job_id].current_agent = "Research Specialist"

    try:
        # Build initial state
        initial_state = {
            "job_id": job_id,
            "query": query,
            "report_type": report_type,
            "llm_provider": llm_provider,
            "max_search_results": max_search_results,
            "research_output": None,
            "analysis_output": None,
            "draft_report": None,
            "reviewed_report": None,
            "final_output": None,
            "agent_results": [],
            "current_step": "research",
            "error": None,
            "progress": 0,
            "executive_summary": None,
            "key_insights": [],
            "sentiment_score": None,
            "confidence_score": None,
            "sources": [],
        }

        # Run workflow in thread pool (CPU-bound)
        loop = asyncio.get_event_loop()
        final_state = await loop.run_in_executor(
            None,
            lambda: compiled_workflow.invoke(initial_state)
        )

        # Update job with results
        completed_at = datetime.utcnow()
        duration = (completed_at - start_time).total_seconds()

        _jobs[job_id].status = "completed"
        _jobs[job_id].final_report = final_state.get("final_output", "")
        _jobs[job_id].executive_summary = final_state.get("executive_summary", "")
        _jobs[job_id].key_insights = final_state.get("key_insights", [])
        _jobs[job_id].sentiment_score = final_state.get("sentiment_score")
        _jobs[job_id].confidence_score = final_state.get("confidence_score")
        _jobs[job_id].sources = final_state.get("sources", [])
        _jobs[job_id].agent_results = final_state.get("agent_results", [])
        _jobs[job_id].completed_at = completed_at
        _jobs[job_id].total_duration_seconds = duration

        _job_status[job_id].status = "completed"
        _job_status[job_id].progress = 100
        _job_status[job_id].message = "Analysis complete!"
        _job_status[job_id].current_agent = None
        _job_status[job_id].agent_results = final_state.get("agent_results", [])

        logger.info(f"Job {job_id} completed in {duration:.1f}s")

    except Exception as e:
        logger.error(f"Job {job_id} failed: {e}")
        _jobs[job_id].status = "failed"
        _job_status[job_id].status = "failed"
        _job_status[job_id].message = f"Analysis failed: {str(e)}"
        _job_status[job_id].progress = 0
