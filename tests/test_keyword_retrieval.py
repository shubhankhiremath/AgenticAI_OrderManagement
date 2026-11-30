from backend.rag.keyword import retrieve_policies


def test_keyword_retrieval_returns_relevant_policy_chunk(tmp_path):
    (tmp_path / "returns.md").write_text(
        "Damaged or defective items may be returned within the eligibility window.",
        encoding="utf-8",
    )
    (tmp_path / "shipping.md").write_text(
        "Shipping updates are provided after the carrier receives an order.",
        encoding="utf-8",
    )

    results = retrieve_policies(
        "Can I return a damaged item?",
        knowledge_dir=tmp_path,
    )

    assert results
    assert results[0]["source"] == "returns.md"
    assert results[0]["distance"] == 0


def test_keyword_retrieval_returns_no_results_for_unmatched_query(tmp_path):
    (tmp_path / "returns.md").write_text(
        "Returns can be requested for eligible delivered orders.",
        encoding="utf-8",
    )

    assert retrieve_policies("astronomy telescope", knowledge_dir=tmp_path) == []


def test_configured_keyword_retriever_uses_policy_directory(tmp_path, monkeypatch):
    (tmp_path / "refund_policy.md").write_text(
        "Refunds are simulated and no payment is returned.",
        encoding="utf-8",
    )
    monkeypatch.setenv("POLICY_RETRIEVER", "keyword")
    monkeypatch.setenv("KNOWLEDGE_BASE_DIR", str(tmp_path))

    from backend.config import get_settings
    from backend.rag.retriever import retrieve_policies as configured_retrieve

    get_settings.cache_clear()
    try:
        results = configured_retrieve("refund payment")
    finally:
        get_settings.cache_clear()

    assert results
    assert results[0]["source"] == "refund_policy.md"
