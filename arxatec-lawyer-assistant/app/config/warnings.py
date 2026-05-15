import warnings


def configure_warnings() -> None:
    """Registers filters to suppress known non-critical warnings."""
    warnings.filterwarnings(
        "ignore",
        message=".*Pydantic V1.*isn't compatible with Python 3.14.*",
        category=UserWarning,
        module="langchain_core._api.deprecation",
    )
