from crewai import Agent, Task
from core.llm_factory import get_llm
import logging

logger = logging.getLogger(__name__)


def create_analyst_agent(llm_provider: str = "openai") -> Agent:
    """
    Agent 2: Analyst
    Analyzes raw research data to find patterns, insights, and trends.
    """
    llm = get_llm(provider=llm_provider, temperature=0.2)

    return Agent(
        role="Senior Business Analyst",
        goal=(
            "Analyze the research data to extract meaningful insights, patterns, "
            "and trends. Identify strengths, weaknesses, opportunities, and threats. "
            "Provide data-driven conclusions with confidence scores."
        ),
        backstory=(
            "You are a world-class business analyst with expertise in strategic analysis, "
            "financial modeling, and market intelligence. You have advised Fortune 500 "
            "companies and have a talent for seeing patterns others miss. "
            "You think critically and always back claims with evidence."
        ),
        llm=llm,
        verbose=True,
        allow_delegation=False,
        max_iter=3,
    )


def create_analysis_task(agent: Agent, query: str, research_output: str = "") -> Task:
    return Task(
        description=f"""
        Analyze the research data collected about: "{query}"

        Perform a deep analysis covering:

        1. SWOT Analysis (Strengths, Weaknesses, Opportunities, Threats)
        2. Key Trends & Patterns identified in the data
        3. Competitive Landscape assessment
        4. Risk Assessment (Low/Medium/High for each risk)
        5. Growth Indicators and metrics
        6. Sentiment Analysis (Positive/Neutral/Negative with score 0-10)
        7. Top 5 Key Insights (most important findings)
        8. Confidence Score (0-100) based on data quality

        Format each section clearly with headers.
        Support every claim with data from the research.
        Be specific - avoid vague statements.
        """,
        agent=agent,
        expected_output=(
            "A structured analytical report with SWOT analysis, trend identification, "
            "risk assessment, sentiment score (0-10), confidence score (0-100), "
            "and top 5 key insights backed by research data."
        ),
        context_variables={"research_context": research_output} if research_output else {},
    )
