from langchain_openai import ChatOpenAI
from langchain_anthropic import ChatAnthropic
from core.config import settings


def get_llm(provider: str = None, temperature: float = 0.1):
    """
    Factory function to get LLM instance.
    Supports OpenAI and Anthropic.
    """
    provider = provider or settings.default_llm

    if provider == "openai":
        return ChatOpenAI(
            model=settings.openai_model,
            api_key=settings.openai_api_key,
            temperature=temperature,
            streaming=True,
        )
    elif provider == "anthropic":
        return ChatAnthropic(
            model=settings.anthropic_model,
            api_key=settings.anthropic_api_key,
            temperature=temperature,
        )
    else:
        raise ValueError(f"Unsupported LLM provider: {provider}")


def get_fast_llm():
    """Faster, cheaper model for intermediate steps."""
    return ChatOpenAI(
        model="gpt-4o-mini",
        api_key=settings.openai_api_key,
        temperature=0.1,
    )
