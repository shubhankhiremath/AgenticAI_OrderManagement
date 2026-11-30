__all__ = ["ingest_knowledge_base", "retrieve_policies"]


def __getattr__(name: str):
    if name == "ingest_knowledge_base":
        from backend.rag.ingest import ingest_knowledge_base

        return ingest_knowledge_base
    if name == "retrieve_policies":
        from backend.rag.retriever import retrieve_policies

        return retrieve_policies
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
