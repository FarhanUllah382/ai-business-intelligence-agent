from crewai import Agent, Task
from core.llm_factory import get_llm
import logging

logger = logging.getLogger(__name__)


def create_writer_agent(llm_provider: str = "openai") -> Agent:
    """
    Agent 3: Writer
    Transforms analysis into a professional, readable report.
    """
    llm = get_llm(provider=llm_provider, temperature=0.4)

    return Agent(
        role="Executive Report Writer",
        goal=(
            "Transform complex analytical data into a clear, compelling, and professional "
            "business intelligence report. The report must be executive-ready, "
            "actionable, and structured for maximum clarity and impact."
        ),
        backstory=(
            "You are an award-winning business writer who has authored reports for "
            "McKinsey, Goldman Sachs, and the World Economic Forum. You have a gift "
            "for translating complex data into clear narratives that drive decisions. "
            "Your reports are known for being concise yet comprehensive."
        ),
        llm=llm,
        verbose=True,
        allow_delegation=False,
        max_iter=3,
    )


def create_writing_task(agent: Agent, query: str, report_type: str = "company") -> Task:
    report_templates = {
        "company": "Company Intelligence Report",
        "market": "Market Analysis Report",
        "technology": "Technology Assessment Report",
        "competitor": "Competitive Intelligence Report",
        "custom": "Intelligence Report",
    }

    report_title = report_templates.get(report_type, "Intelligence Report")

    return Task(
        description=f"""
        Write a professional {report_title} about: "{query}"

        The report MUST follow this exact structure:

        # {report_title}: [Topic Name]
        **Date:** [Current Date]
        **Classification:** Business Intelligence

        ## Executive Summary
        [2-3 paragraph summary of the most critical findings]

        ## Key Highlights
        [5-7 bullet points of the most important data points]

        ## Detailed Analysis

        ### Market Overview
        [Comprehensive market context and background]

        ### SWOT Analysis
        **Strengths:** [Detailed strengths]
        **Weaknesses:** [Detailed weaknesses]
        **Opportunities:** [Detailed opportunities]
        **Threats:** [Detailed threats]

        ### Trend Analysis
        [Key trends with supporting data]

        ### Competitive Landscape
        [Market positioning and competitive dynamics]

        ### Risk Assessment
        [Categorized risks with severity ratings]

        ## Strategic Recommendations
        [5 actionable recommendations based on findings]

        ## Conclusion
        [Forward-looking conclusion with key takeaways]

        ## Data Sources
        [List all sources referenced]

        ---
        Use professional language. Be specific with numbers and data.
        Every section must have substantial content.
        """,
        agent=agent,
        expected_output=(
            "A complete, professionally written business intelligence report "
            "following the exact structure specified, with executive summary, "
            "detailed analysis sections, strategic recommendations, and proper formatting."
        ),
    )
