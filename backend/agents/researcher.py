from crewai import Agent, Task
from langchain_community.tools import DuckDuckGoSearchRun
from langchain.tools import Tool
from core.llm_factory import get_llm
import logging

logger = logging.getLogger(__name__)


def get_search_tool():
    search = DuckDuckGoSearchRun()
    return Tool(
        name="Web Search",
        description="Search the web for current information about companies, markets, and industries.",
        func=search.run,
    )


def create_researcher_agent(llm_provider: str = "openai") -> Agent:
    """
    Agent 1: Researcher
    Collects raw information from web searches.
    """
    llm = get_llm(provider=llm_provider, temperature=0.1)

    return Agent(
        role="Senior Research Specialist",
        goal=(
            "Conduct comprehensive research on the given topic using web searches. "
            "Gather factual, recent, and relevant information from multiple sources. "
            "Focus on quantitative data, market figures, and credible facts."
        ),
        backstory=(
            "You are an expert research analyst with 15 years of experience in "
            "business intelligence and market research. You are known for finding "
            "accurate, relevant data quickly and presenting it in a structured way. "
            "You always verify information across multiple sources."
        ),
        tools=[get_search_tool()],
        llm=llm,
        verbose=True,
        allow_delegation=False,
        max_iter=5,
    )


def create_research_task(agent: Agent, query: str, max_results: int = 5) -> Task:
    return Task(
        description=f"""
        Research the following topic thoroughly: "{query}"

        Your research MUST include:
        1. Key facts, figures, and statistics
        2. Recent news and developments (last 6-12 months)
        3. Market size, revenue, or scale where applicable
        4. Key players, competitors, or stakeholders
        5. Challenges and opportunities
        6. At least {max_results} different data points or findings

        Format your findings as structured bullet points.
        Include source URLs where possible.
        Focus on factual, verifiable information only.
        """,
        agent=agent,
        expected_output=(
            "A comprehensive research summary with structured bullet points covering "
            "all key aspects of the topic, including facts, figures, recent developments, "
            "and source references."
        ),
    )
