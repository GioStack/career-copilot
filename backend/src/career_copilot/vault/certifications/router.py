import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from career_copilot.core.database import get_db
from career_copilot.vault.certifications.models import CertificationORM
from career_copilot.vault.certifications.schemas import Certification, CertificationRead

router = APIRouter(prefix="/certifications", tags=["certifications"])


def to_columns(certification: Certification) -> dict[str, object]:
    """Return the certification's fields as column values for the database."""
    columns = certification.model_dump()
    # The database has no URL type, so the URL is stored as text.
    if columns["credential_url"] is not None:
        columns["credential_url"] = str(columns["credential_url"])
    return columns


@router.post("", status_code=201)
def create_certification(
    certification: Certification, db: Annotated[Session, Depends(get_db)]
) -> CertificationRead:
    """Create a certification and return it with its generated id."""
    certification_orm = CertificationORM(**to_columns(certification))
    db.add(certification_orm)
    db.commit()
    # Load the saved row explicitly, including any values set by the database.
    db.refresh(certification_orm)
    return CertificationRead.model_validate(certification_orm)


@router.get("")
def list_certifications(db: Annotated[Session, Depends(get_db)]) -> list[CertificationRead]:
    """Return all certifications, newest issue date first."""
    certifications = db.scalars(
        select(CertificationORM).order_by(CertificationORM.issue_date.desc())
    ).all()
    return [CertificationRead.model_validate(orm) for orm in certifications]


@router.get("/{certification_id}")
def get_certification(
    certification_id: uuid.UUID, db: Annotated[Session, Depends(get_db)]
) -> CertificationRead:
    """Return one certification by id, or 404 if it does not exist."""
    certification_orm = db.get(CertificationORM, certification_id)
    if certification_orm is None:
        raise HTTPException(status_code=404, detail="Certification not found")

    return CertificationRead.model_validate(certification_orm)


@router.put("/{certification_id}")
def update_certification(
    certification_id: uuid.UUID,
    certification: Certification,
    db: Annotated[Session, Depends(get_db)],
) -> CertificationRead:
    """Replace a certification's fields, or 404 if it does not exist."""
    certification_orm = db.get(CertificationORM, certification_id)
    if certification_orm is None:
        raise HTTPException(status_code=404, detail="Certification not found")

    # PUT replaces every field with the values from the request.
    for field, value in to_columns(certification).items():
        setattr(certification_orm, field, value)

    # No db.add(): the object was loaded by this session, so changes are tracked.
    db.commit()
    db.refresh(certification_orm)
    return CertificationRead.model_validate(certification_orm)


@router.delete("/{certification_id}", status_code=204)
def delete_certification(
    certification_id: uuid.UUID, db: Annotated[Session, Depends(get_db)]
) -> None:
    """Delete a certification, or 404 if it does not exist."""
    certification_orm = db.get(CertificationORM, certification_id)
    if certification_orm is None:
        raise HTTPException(status_code=404, detail="Certification not found")

    db.delete(certification_orm)
    db.commit()
