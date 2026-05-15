# Architectural Decision Records (ADR)

This document records the key architectural decisions made for the project, including the context and rationale behind them.

## 1. Vector Database: Qdrant

### Decision

We have selected **Qdrant** as our vector database solution.

### Rationale

- **Open Source & Community:** Qdrant is open-source with a highly active and supportive community.
- **Documentation:** It offers excellent, comprehensive documentation.
- **Ecosystem Integration:** It provides robust integration with **Python** and **LangChain**, which are central to our RAG (Retrieval-Augmented Generation) pipeline.
- **Performance:** Optimized for high-performance vector similarity search.

## 2. Programming Language: Python

### Decision

The backend is developed in **Python**.

### Rationale

- **Scalability:** Python allows us to scale development effectively.
- **Data Science Ecosystem:** It provides access to a vast ecosystem of tools for data manipulation and analysis.
- **AI/ML Integration:** Python is the native language of AI. It seamlessly integrates with machine learning libraries and tools required for our RAG architecture.
- **Compatibility:** Excellent compatibility with the specific tools and libraries we utilize.

## 3. Web Framework: FastAPI

### Decision

We use **FastAPI** for building our REST API.

### Rationale

- **Modern & Fast:** It is one of the fastest Python frameworks available.
- **Integration:** Facilitates easy integration with other components.
- **Developer Experience:** Provides automatic validation, serialization, and interactive documentation.

## 4. LLM Models

### Decision

Model selection is dynamic and primarily driven by **cost-effectiveness** and performance requirements at the time of usage. We currently utilize models that offer the best balance between price and quality for our specific use cases.

## 5. Dependency Management: Poetry

### Decision

We use **Poetry** for dependency management and packaging.

### Rationale

- **Consistency:** Helps maintain a consistent development environment across different machines.
- **Dependency Resolution:** robust dependency resolution compared to standard `pip`.
- **Ease of Use:** Simplifies the management of libraries and virtual environments.
