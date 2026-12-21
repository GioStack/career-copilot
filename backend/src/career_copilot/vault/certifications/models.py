import uuid
from datetime import date

from sqlalchemy.orm import Mapped, mapped_column

from career_copilot.core.database import Base


class CertificationORM(Base):
    """Database table for certifications; inheriting `Base` registers it for Alembic."""

    __tablename__ = "certifications"

    # UUIDs instead of auto-increment ids (see ADR 0005).
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    name: Mapped[str]
    issuer: Mapped[str]
    issue_date: Mapped[date]
    # Empty means it does not expire.
    expiry_date: Mapped[date | None]
    credential_url: Mapped[str | None]
