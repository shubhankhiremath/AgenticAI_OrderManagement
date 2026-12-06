from __future__ import annotations

from pathlib import Path

from backend.config import PROJECT_ROOT
from backend.database.import_data import import_dataset


def build_vercel_database(database_path: str | Path | None = None) -> dict[str, int]:
    path = Path(database_path or PROJECT_ROOT / "data" / "olist.db")
    path.parent.mkdir(parents=True, exist_ok=True)
    return import_dataset(
        dataset_dir=PROJECT_ROOT / "dataset",
        database_url=f"sqlite:///{path.resolve().as_posix()}",
    )


def main() -> None:
    counts = build_vercel_database()
    print(f"Vercel seed database ready: {counts.get('orders', 0)} orders")


if __name__ == "__main__":
    main()
