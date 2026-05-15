import uuid
from datetime import date, datetime
from typing import Optional

from sqlalchemy import Boolean, ForeignKey, Integer, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class Document(Base):
    """Legal document metadata (PostgreSQL)."""

    __tablename__ = "documents"

    document_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    title: Mapped[str] = mapped_column(Text, nullable=False)
    jurisdiction: Mapped[str] = mapped_column(Text, nullable=False)
    legal_area: Mapped[str] = mapped_column(Text, nullable=False)
    subarea: Mapped[str] = mapped_column(Text, nullable=False)
    source: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(Text, nullable=False)
    version: Mapped[int] = mapped_column(Integer, nullable=False)
    effective_date: Mapped[date] = mapped_column(nullable=False)
    language: Mapped[str] = mapped_column(Text, nullable=False)
    s3_key: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    user_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.user_id", ondelete="SET NULL"),
        nullable=True,
    )
    created_at: Mapped[datetime] = mapped_column(nullable=False)
    updated_at: Mapped[datetime] = mapped_column(nullable=False)

    user: Mapped[Optional["User"]] = relationship(
        "User",
        back_populates="documents",
    )
    relations_from: Mapped[list["DocumentRelation"]] = relationship(
        "DocumentRelation",
        foreign_keys="DocumentRelation.document_id",
        back_populates="document",
    )
    relations_to: Mapped[list["DocumentRelation"]] = relationship(
        "DocumentRelation",
        foreign_keys="DocumentRelation.related_doc_id",
        back_populates="related_document",
    )


class DocumentRelation(Base):
    """Relation between two legal documents (cites, amended_by, repealed_by)."""

    __tablename__ = "document_relations"

    document_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("documents.document_id", ondelete="CASCADE"),
        primary_key=True,
    )
    related_doc_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("documents.document_id", ondelete="CASCADE"),
        primary_key=True,
    )
    relation_type: Mapped[str] = mapped_column(
        Text, primary_key=True, nullable=False
    )  # cites, amended_by, repealed_by

    document: Mapped["Document"] = relationship(
        "Document",
        foreign_keys=[document_id],
        back_populates="relations_from",
    )
    related_document: Mapped["Document"] = relationship(
        "Document",
        foreign_keys=[related_doc_id],
        back_populates="relations_to",
    )

    __table_args__ = ()


class User(Base):
    """Application user for authentication."""

    __tablename__ = "users"

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    full_name: Mapped[str] = mapped_column(Text, nullable=False)
    username: Mapped[str] = mapped_column(Text, unique=True, nullable=False)
    email: Mapped[str] = mapped_column(Text, unique=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(Text, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(nullable=False)
    updated_at: Mapped[datetime] = mapped_column(nullable=False)

    documents: Mapped[list["Document"]] = relationship(
        "Document",
        back_populates="user",
    )
