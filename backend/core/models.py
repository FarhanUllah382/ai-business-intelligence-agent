from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from enum import Enum
from datetime import datetime


class LLMProvider(str, Enum):
    OPENAI = "openai"
    ANTHROPIC = "anthropic"


class ReportType(str, Enum):
    COMPANY = "company"
    MARKET = "market"
    TECHNOLOGY = "technology"
    COMPETITOR = "competitor"
    CUSTOM = "custom"


class AgentStatus(str, Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"


class AgentResult(BaseModel):
    agent_name: str
    status: AgentStatus
    output: Optional[str] = None
    error: Optional[str] = None
    duration_seconds: Optional[float] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class AnalysisRequest(BaseModel):
    query: str = Field(..., description="Company name, topic, or question to analyze")
    report_type: ReportType = ReportType.COMPANY
    llm_provider: LLMProvider = LLMProvider.OPENAI
    max_search_results: int = Field(default=5, ge=1, le=20)
    include_sentiment: bool = True
    include_competitors: bool = True


class AnalysisResponse(BaseModel):
    job_id: str
    query: str
    report_type: ReportType
    status: str
    agent_results: List[AgentResult] = []
    final_report: Optional[str] = None
    executive_summary: Optional[str] = None
    key_insights: List[str] = []
    sentiment_score: Optional[float] = None
    confidence_score: Optional[float] = None
    sources: List[str] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)
    completed_at: Optional[datetime] = None
    total_duration_seconds: Optional[float] = None


class JobStatus(BaseModel):
    job_id: str
    status: str
    progress: int = Field(default=0, ge=0, le=100)
    current_agent: Optional[str] = None
    agent_results: List[AgentResult] = []
    message: Optional[str] = None


class HealthResponse(BaseModel):
    status: str
    version: str
    llm_providers: List[str]
    timestamp: datetime = Field(default_factory=datetime.utcnow)
