from .file_messages.v1.collection import (
    DISTANCE as FILE_MESSAGES_DISTANCE,
)
from .file_messages.v1.collection import (
    NAME as FILE_MESSAGES_NAME,
)
from .file_messages.v1.collection import (
    VECTOR_SIZE as FILE_MESSAGES_VECTOR_SIZE,
)
from .files.v1.collection import (
    DISTANCE as FILES_DISTANCE,
)
from .files.v1.collection import (
    NAME as FILES_NAME,
)
from .files.v1.collection import (
    VECTOR_SIZE as FILES_VECTOR_SIZE,
)
from .messages.v1.collection import (  # noqa: I001
    DISTANCE as MESSAGES_DISTANCE,
)
from .messages.v1.collection import (
    NAME as MESSAGES_NAME,
)
from .messages.v1.collection import (
    VECTOR_SIZE as MESSAGES_VECTOR_SIZE,
)

COLLECTIONS = [
    {
        "name": FILES_NAME,
        "vector_size": FILES_VECTOR_SIZE,
        "distance": FILES_DISTANCE,
    },
    {
        "name": FILE_MESSAGES_NAME,
        "vector_size": FILE_MESSAGES_VECTOR_SIZE,
        "distance": FILE_MESSAGES_DISTANCE,
    },
    {
        "name": MESSAGES_NAME,
        "vector_size": MESSAGES_VECTOR_SIZE,
        "distance": MESSAGES_DISTANCE,
    },
]
