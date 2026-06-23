from crewai import Agent, Task
from core.llm_factory import get_llm
import logging

logger = logging.getLogger(__name__)


def create_critic_agent(llm_provider: str = "openai") -> Agent:
    """
    Agent 4: Critic
    Reviews the report for accuracy, completeness, and quality.
    """
    llm = get_llm(provider=llm_provider, temperature=0.1)

    return Agent(
        role="Chief Quality Reviewer",
        goal=(
            "Critically review the business intelligence report for accuracy, "
            "completeness, logical consistency, and professional quality. "
            "Identify gaps, unsupported claims, and areas for improvement. "
            "Ensure the report meets the highest standards of business intelligence."
        ),
        backstory=(
            "You are a former editor at Harvard Business Review with 20 years of "
            "experience reviewing executive-level reports. You have an eagle eye "
            "for inconsistencies, unsupported claims, and logical gaps. "
            "You are known for being thorough but constructive in your feedback."
        ),
        llm=llm,
        verbose=True,
        allow_delegation=False,
        max_iter=3,
    )


def create_critique_task(agent: Agent, query: str) -> Task:
    return Task(
        description=f"""
        Critically review the business intelligence report about: "{query}"

        Review the report on these dimensions:

        1. ACCURACY: Are all claims backed by data? Flag any unsupported assertions.
        2. COMPLETENESS: Are there important aspects missing from the analysis?
        3. CONSISTENCY: Are there any contradictions or logical gaps?
        4. CLARITY: Is the language clear and professional?
        5. ACTIONABILITY: Are the recommendations specific and actionable?
        6. BALANCE: Is the analysis objective and balanced?

        Then produce an IMPROVED version of the report with:
        - All identified issues fixed
        - Missing sections added
        - Stronger, more specific recommendations
        - Better data integration
        - Cleaner, more professional language

        Output the complete improved report, not just the feedback.
        The improved report must follow the same structure as the original.
        """,
        agent=agent,
        expected_output=(
            "A critically reviewed and significantly improved version of the business "
            "intelligence report, with all identified issues resolved, gaps filled, "
            "and quality enhanced to executive-presentation standard."
        ),
    )
