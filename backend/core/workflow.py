from langgraph.graph import StateGraph, END
from typing import TypedDict, Optional, List, Dict, Any
from crewai import Crew, Process
import json
import re
import logging
import time
from datetime import datetime

from agents.researcher import create_researcher_agent, create_research_task
from agents.analyst import create_analyst_agent, create_analysis_task
from agents.writer import create_writer_agent, create_writing_task
from agents.critic import create_critic_agent, create_critique_task
from agents.formatter import create_formatter_agent, create_formatting_task
from core.models import AgentResult, AgentStatus

logger = logging.getLogger(__name__)


# ── LangGraph State ──────────────────────────────────────────────────────────
class WorkflowState(TypedDict):
    job_id: str
    query: str
    report_type: str
    llm_provider: str
    max_search_results: int

    # Agent outputs
    research_output: Optional[str]
    analysis_output: Optional[str]
    draft_report: Optional[str]
    reviewed_report: Optional[str]
    final_output: Optional[str]

    # Tracking
    agent_results: List[Dict]
    current_step: str
    error: Optional[str]
    progress: int

    # Extracted structured data
    executive_summary: Optional[str]
    key_insights: List[str]
    sentiment_score: Optional[float]
    confidence_score: Optional[float]
    sources: List[str]


# ── Node Functions ────────────────────────────────────────────────────────────
def research_node(state: WorkflowState) -> WorkflowState:
    """Node 1: Research Agent"""
    start = time.time()
    logger.info(f"[{state['job_id']}] Starting research node")

    try:
        agent = create_researcher_agent(state["llm_provider"])
        task = create_research_task(agent, state["query"], state["max_search_results"])

        crew = Crew(agents=[agent], tasks=[task], process=Process.sequential, verbose=False)
        result = crew.kickoff()

        duration = time.time() - start
        output = str(result) if result else "No research output generated."

        state["research_output"] = output
        state["current_step"] = "analysis"
        state["progress"] = 25
        state["agent_results"].append({
            "agent_name": "Research Specialist",
            "status": "completed",
            "output": output[:500] + "..." if len(output) > 500 else output,
            "duration_seconds": round(duration, 2),
            "timestamp": datetime.utcnow().isoformat(),
        })

    except Exception as e:
        logger.error(f"Research node failed: {e}")
        state["research_output"] = f"Research encountered an issue: {str(e)}. Proceeding with limited data."
        state["agent_results"].append({
            "agent_name": "Research Specialist",
            "status": "failed",
            "error": str(e),
            "duration_seconds": round(time.time() - start, 2),
            "timestamp": datetime.utcnow().isoformat(),
        })
        state["current_step"] = "analysis"
        state["progress"] = 25

    return state


def analysis_node(state: WorkflowState) -> WorkflowState:
    """Node 2: Analysis Agent"""
    start = time.time()
    logger.info(f"[{state['job_id']}] Starting analysis node")

    try:
        agent = create_analyst_agent(state["llm_provider"])
        task = create_analysis_task(agent, state["query"], state.get("research_output", ""))

        crew = Crew(agents=[agent], tasks=[task], process=Process.sequential, verbose=False)
        result = crew.kickoff()

        duration = time.time() - start
        output = str(result) if result else "No analysis output generated."

        state["analysis_output"] = output
        state["current_step"] = "writing"
        state["progress"] = 50
        state["agent_results"].append({
            "agent_name": "Business Analyst",
            "status": "completed",
            "output": output[:500] + "..." if len(output) > 500 else output,
            "duration_seconds": round(duration, 2),
            "timestamp": datetime.utcnow().isoformat(),
        })

    except Exception as e:
        logger.error(f"Analysis node failed: {e}")
        state["analysis_output"] = f"Analysis note: {str(e)}"
        state["agent_results"].append({
            "agent_name": "Business Analyst",
            "status": "failed",
            "error": str(e),
            "duration_seconds": round(time.time() - start, 2),
            "timestamp": datetime.utcnow().isoformat(),
        })
        state["current_step"] = "writing"
        state["progress"] = 50

    return state


def writing_node(state: WorkflowState) -> WorkflowState:
    """Node 3: Writer Agent"""
    start = time.time()
    logger.info(f"[{state['job_id']}] Starting writing node")

    try:
        agent = create_writer_agent(state["llm_provider"])
        task = create_writing_task(agent, state["query"], state["report_type"])

        crew = Crew(agents=[agent], tasks=[task], process=Process.sequential, verbose=False)
        result = crew.kickoff()

        duration = time.time() - start
        output = str(result) if result else "No report generated."

        state["draft_report"] = output
        state["current_step"] = "review"
        state["progress"] = 70
        state["agent_results"].append({
            "agent_name": "Report Writer",
            "status": "completed",
            "output": output[:500] + "..." if len(output) > 500 else output,
            "duration_seconds": round(duration, 2),
            "timestamp": datetime.utcnow().isoformat(),
        })

    except Exception as e:
        logger.error(f"Writing node failed: {e}")
        state["draft_report"] = state.get("analysis_output", "Report generation failed.")
        state["agent_results"].append({
            "agent_name": "Report Writer",
            "status": "failed",
            "error": str(e),
            "duration_seconds": round(time.time() - start, 2),
            "timestamp": datetime.utcnow().isoformat(),
        })
        state["current_step"] = "review"
        state["progress"] = 70

    return state


def review_node(state: WorkflowState) -> WorkflowState:
    """Node 4: Critic Agent"""
    start = time.time()
    logger.info(f"[{state['job_id']}] Starting review node")

    try:
        agent = create_critic_agent(state["llm_provider"])
        task = create_critique_task(agent, state["query"])

        crew = Crew(agents=[agent], tasks=[task], process=Process.sequential, verbose=False)
        result = crew.kickoff()

        duration = time.time() - start
        output = str(result) if result else state.get("draft_report", "")

        state["reviewed_report"] = output
        state["current_step"] = "formatting"
        state["progress"] = 85
        state["agent_results"].append({
            "agent_name": "Quality Reviewer",
            "status": "completed",
            "output": output[:500] + "..." if len(output) > 500 else output,
            "duration_seconds": round(duration, 2),
            "timestamp": datetime.utcnow().isoformat(),
        })

    except Exception as e:
        logger.error(f"Review node failed: {e}")
        state["reviewed_report"] = state.get("draft_report", "")
        state["agent_results"].append({
            "agent_name": "Quality Reviewer",
            "status": "failed",
            "error": str(e),
            "duration_seconds": round(time.time() - start, 2),
            "timestamp": datetime.utcnow().isoformat(),
        })
        state["current_step"] = "formatting"
        state["progress"] = 85

    return state


def formatting_node(state: WorkflowState) -> WorkflowState:
    """Node 5: Formatter Agent"""
    start = time.time()
    logger.info(f"[{state['job_id']}] Starting formatting node")

    try:
        agent = create_formatter_agent()
        task = create_formatting_task(agent, state["query"])

        crew = Crew(agents=[agent], tasks=[task], process=Process.sequential, verbose=False)
        result = crew.kickoff()

        duration = time.time() - start
        output = str(result) if result else state.get("reviewed_report", "")

        # Extract structured data
        structured = extract_structured_data(output)

        state["final_output"] = clean_report(output)
        state["executive_summary"] = structured.get("executive_summary", "")
        state["key_insights"] = structured.get("key_insights", [])
        state["sentiment_score"] = structured.get("sentiment_score")
        state["confidence_score"] = structured.get("confidence_score")
        state["sources"] = structured.get("sources", [])
        state["current_step"] = "completed"
        state["progress"] = 100

        state["agent_results"].append({
            "agent_name": "Formatter",
            "status": "completed",
            "output": "Report formatted and structured data extracted successfully.",
            "duration_seconds": round(duration, 2),
            "timestamp": datetime.utcnow().isoformat(),
        })

    except Exception as e:
        logger.error(f"Formatting node failed: {e}")
        state["final_output"] = state.get("reviewed_report", state.get("draft_report", ""))
        state["agent_results"].append({
            "agent_name": "Formatter",
            "status": "failed",
            "error": str(e),
            "duration_seconds": round(time.time() - start, 2),
            "timestamp": datetime.utcnow().isoformat(),
        })
        state["current_step"] = "completed"
        state["progress"] = 100

    return state


def extract_structured_data(output: str) -> Dict:
    """Extract JSON structured data from formatter output."""
    try:
        pattern = r"STRUCTURED_DATA_START\s*(.*?)\s*STRUCTURED_DATA_END"
        match = re.search(pattern, output, re.DOTALL)
        if match:
            json_str = match.group(1).strip()
            return json.loads(json_str)
    except Exception as e:
        logger.warning(f"Could not extract structured data: {e}")
    return {}


def clean_report(output: str) -> str:
    """Remove structured data block from final report."""
    cleaned = re.sub(
        r"STRUCTURED_DATA_START.*?STRUCTURED_DATA_END",
        "",
        output,
        flags=re.DOTALL,
    ).strip()
    return cleaned


# ── Build LangGraph ──────────────────────────────────────────────────────────
def build_workflow() -> StateGraph:
    workflow = StateGraph(WorkflowState)

    # Add nodes
    workflow.add_node("research", research_node)
    workflow.add_node("analysis", analysis_node)
    workflow.add_node("writing", writing_node)
    workflow.add_node("review", review_node)
    workflow.add_node("formatting", formatting_node)

    # Add edges (linear pipeline)
    workflow.set_entry_point("research")
    workflow.add_edge("research", "analysis")
    workflow.add_edge("analysis", "writing")
    workflow.add_edge("writing", "review")
    workflow.add_edge("review", "formatting")
    workflow.add_edge("formatting", END)

    return workflow.compile()


# Singleton compiled graph
compiled_workflow = build_workflow()
