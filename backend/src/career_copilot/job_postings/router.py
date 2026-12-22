import logging
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from pydantic_ai.exceptions import AgentRunError
from pydantic_ai.models import Model

from career_copilot.job_postings.agent import job_posting_agent
from career_copilot.job_postings.schemas import JobPosting, JobRequirements
from career_copilot.llm.model import LLMNotConfiguredError, get_model

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/job-postings", tags=["job postings"])


def get_llm() -> Model:
    """Return the configured LLM, or 503 if it is not set up."""
    try:
        return get_model()
    except LLMNotConfiguredError as error:
        raise HTTPException(status_code=503, detail="The LLM is not configured") from error


@router.post("/analyze")
async def analyze_job_posting(
    job_posting: JobPosting, llm: Annotated[Model, Depends(get_llm)]
) -> JobRequirements:
    """Return what a job posting asks for, or 502 if the LLM does not give a valid answer."""
    try:
        result = await job_posting_agent.run(job_posting.text, model=llm)
    except AgentRunError as error:
        # The client gets a short message; the reason, e.g. a wrong key, is for the terminal.
        logger.error("The LLM call failed: %s", error)
        raise HTTPException(status_code=502, detail="The LLM did not answer") from error
    return result.output
