"""Add s3_key to documents table.

Revision ID: 002
Revises: 001
Create Date: 2025-01-31

"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "002"
down_revision: Union[str, Sequence[str], None] = "001"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "documents",
        sa.Column("s3_key", sa.Text(), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("documents", "s3_key")
