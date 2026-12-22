from pydantic import BaseModel, Field


class JobPosting(BaseModel):
    """Job posting sent by the client, as copied from the website."""

    text: str = Field(min_length=1, max_length=20_000)


class JobRequirements(BaseModel):
    """What a job posting asks for. The LLM fills this in; it reads the descriptions."""

    title: str | None = Field(description="Job title, or null if the posting does not name one")
    company: str | None = Field(description="Company name, or null if the posting does not name it")
    required: list[str] = Field(description="Requirements a candidate must have")
    preferred: list[str] = Field(description="Requirements that are a plus but not needed")
    responsibilities: list[str] = Field(description="What the person will do in the job")
    keywords: list[str] = Field(
        description="Every technology, tool, method and field of knowledge named anywhere in the "
        "posting, one name in each item, for example AWS, Agile or Budgeting"
    )
