from crewai import Agent, Task
from core.llm_factory import get_fast_llm
import logging

logger = logging.getLogger(__name__)


def create_formatter_agent() -> Agent:
    """
    Agent 5: Formatter
    Extracts structured data and polishes final output.
    """
    llm = get_fast_llm()

    return Agent(
        role="Data Extraction & Formatting Specialist",
        goal=(
            "Extract structured data from the final report and format it perfectly "
            "for both human reading and API consumption. Extract key metrics, "
            "sentiment scores, confidence levels, and key insights as structured data."
        ),
        backstory=(
            "You are a data engineering specialist who transforms unstructured reports "
            "into perfectly formatted, machine-readable outputs. You have built data "
            "pipelines for Bloomberg and Reuters. You are meticulous about structure "
            "and always produce clean, consistent JSON-compatible outputs."
        ),
        llm=llm,
        verbose=True,
        allow_delegation=False,
        max_iter=2,
    )


def create_formatting_task(agent: Agent, query: str) -> Task:
    return Task(
        description=f"""
        Take the final reviewed report about "{query}" and produce a perfectly structured output.

        Extract and format the following as JSON-like structure at the END of your output:

        STRUCTURED_DATA_START
        {{
            "executive_summary": "2-3 sentence executive summary",
            "key_insights": [
                "Insight 1",
                "Insight 2",
                "Insight 3",
                "Insight 4",
                "Insight 5"
            ],
            "sentiment_score": <float between 0-10>,
            "confidence_score": <float between 0-100>,
            "risk_level": "<Low|Medium|High>",
            "top_opportunities": ["Opportunity 1", "Opportunity 2", "Opportunity 3"],
            "top_risks": ["Risk 1", "Risk 2", "Risk 3"],
            "recommendations": [
                "Recommendation 1",
                "Recommendation 2",
                "Recommendation 3"
            ],
            "sources": ["source1", "source2"]
        }}
        STRUCTURED_DATA_END

        Then output the complete final polished report above this structured data block.
        The report should be beautifully formatted with proper markdown.
        """,
        agent=agent,
        expected_output=(
            "The complete final polished report in markdown format, followed by "
            "a STRUCTURED_DATA block containing extracted metrics including executive_summary, "
            "key_insights array, sentiment_score, confidence_score, risk_level, "
            "top_opportunities, top_risks, recommendations, and sources."
        ),
    )
