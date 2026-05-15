from langchain_text_splitters import (
    RecursiveCharacterTextSplitter,
)

from .helpers import (
    choose_sizes,
    detect_type,
    guess_separators,
    info_density,
    token_count,
)


def dynamic_chunk_text(
    text: str,
    chunk_size: int | None = None,
    chunk_overlap: int | None = None,
    prefer_tokens: bool = True,
    encoding_name: str = "cl100k_base",
) -> list[str]:
    src = text.strip()
    if not src:
        return []
    content_type = detect_type(src)
    tokens = token_count(src, encoding_name)
    density = info_density(src)
    auto_size, auto_overlap = choose_sizes(tokens, content_type, density)
    size = chunk_size or auto_size
    overlap = auto_overlap if chunk_overlap is None else chunk_overlap
    separators = guess_separators(src)
    if prefer_tokens:
        try:
            splitter = RecursiveCharacterTextSplitter.from_tiktoken_encoder(
                encoding_name=encoding_name,
                chunk_size=size,
                chunk_overlap=overlap,
                separators=separators,
                keep_separator=False,
            )
            return splitter.split_text(src)
        except Exception:
            pass
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=size,
        chunk_overlap=overlap,
        separators=separators,
        keep_separator=False,
    )
    return splitter.split_text(src)
