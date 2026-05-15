"""L2 normalization of vectors for use with Distance.DOT in Qdrant.

With Distance.DOT, the dot product between vectors depends on their length.
Normalizing to unit length makes dot(a, b) = cos(θ): only direction matters,
and scores are comparable in [-1, 1].
"""

import math
from typing import List

from langchain_core.embeddings import Embeddings


def normalize_l2(vector: List[float]) -> List[float]:
    """Return the vector normalized to L2 norm 1. If the norm is 0, return the vector unchanged."""
    norm = math.sqrt(sum(x * x for x in vector))
    if norm == 0:
        return vector
    return [x / norm for x in vector]


class NormalizedEmbeddings(Embeddings):
    """Wrapper that L2-normalizes vectors returned by an underlying embedding.

    Useful when the Qdrant collection uses Distance.DOT: unit vectors
    make the dot product equivalent to cosine similarity.
    """

    def __init__(self, embedding: Embeddings) -> None:
        self._embedding = embedding

    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        vectors = self._embedding.embed_documents(texts)
        return [normalize_l2(v) for v in vectors]

    def embed_query(self, text: str) -> List[float]:
        vector = self._embedding.embed_query(text)
        return normalize_l2(vector)
