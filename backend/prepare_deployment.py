from __future__ import annotations

import chromadb
from sqlalchemy import inspect, text

from backend.config import get_settings
from backend.database.import_data import import_dataset
from backend.database.session import make_engine
from backend.logging_setup import configure_logging, get_logger
from backend.rag.ingest import COLLECTION, ingest_knowledge_base

configure_logging()
logger = get_logger("deployment")


def ensure_database() -> None:
    settings = get_settings()
    engine = make_engine(settings.database_url)
    with engine.connect() as connection:
        has_orders = inspect(connection).has_table("orders")
        order_count = (
            connection.execute(text("SELECT COUNT(*) FROM orders")).scalar_one()
            if has_orders
            else 0
        )
    engine.dispose()

    if order_count:
        logger.info("deployment_database status=existing orders=%s", order_count)
        return

    logger.info("deployment_database status=importing")
    counts = import_dataset()
    logger.info("deployment_database status=ready tables=%s", len(counts))


def ensure_policy_index() -> None:
    settings = get_settings()
    client = chromadb.PersistentClient(path=settings.chroma_path)
    existing = {collection.name for collection in client.list_collections()}

    if COLLECTION in existing:
        collection = client.get_collection(name=COLLECTION)
        if collection.count():
            logger.info("deployment_policy_index status=existing")
            return

    logger.info("deployment_policy_index status=ingesting")
    chunk_count = ingest_knowledge_base()
    logger.info("deployment_policy_index status=ready chunks=%s", chunk_count)


def main() -> None:
    ensure_database()
    ensure_policy_index()


if __name__ == "__main__":
    main()
