from datetime import datetime

import pytest
from sqlalchemy import inspect, text

from backend.database.models import Order, OrderPayment, SupportTicket
from backend.database.session import configure_engine, engine, get_session, init_db
from backend.services.exception_service import evaluate_order_exceptions
from backend.services.order_service import (
    get_order_details,
    get_order_items,
    get_order_status,
    get_payment_details,
)
from backend.services.ticket_service import create_support_ticket
from tests.conftest import SAMPLE_ORDER_IDS


def test_database_initialization(tmp_path):
    url = f"sqlite:///{(tmp_path / 'init.db').as_posix()}"
    bind = configure_engine(url)
    init_db(bind)
    names = inspect(bind).get_table_names()
    for table in [
        "orders",
        "order_items",
        "customers",
        "products",
        "sellers",
        "order_payments",
        "order_reviews",
        "support_tickets",
    ]:
        assert table in names


def test_session_dependency_uses_configured_engine(sample_db):
    session_generator = get_session()
    session = next(session_generator)
    try:
        assert session.scalar(text("SELECT COUNT(*) FROM orders")) == len(SAMPLE_ORDER_IDS)
    finally:
        session_generator.close()


def test_dashboard_api_uses_configured_session(db_session):
    from fastapi.testclient import TestClient

    from backend.main import app

    def override_session():
        yield db_session

    app.dependency_overrides[get_session] = override_session
    try:
        with TestClient(app) as client:
            response = client.get("/api/dashboard")
        assert response.status_code == 200
        assert response.json()["total_orders"] == len(SAMPLE_ORDER_IDS)
    finally:
        app.dependency_overrides.pop(get_session, None)


def test_data_loading_row_counts(db_session):
    count = db_session.scalar(text("SELECT COUNT(*) FROM orders"))
    assert count == len(SAMPLE_ORDER_IDS)
    assert db_session.get(Order, SAMPLE_ORDER_IDS[0]) is not None


def test_order_status(db_session):
    result = get_order_status(db_session, SAMPLE_ORDER_IDS[0])
    assert result["found"] is True
    assert result["order_status"] == "delivered"


def test_order_lookup_missing(db_session):
    result = get_order_status(db_session, "does-not-exist-order-id")
    assert result["found"] is False


def test_order_details_and_items(db_session):
    details = get_order_details(db_session, SAMPLE_ORDER_IDS[0])
    assert details["found"] is True
    assert details["customer"]["state"]
    items = get_order_items(db_session, SAMPLE_ORDER_IDS[0])
    assert items["item_count"] >= 1
    payments = get_payment_details(db_session, SAMPLE_ORDER_IDS[0])
    assert payments["payment_count"] >= 1


@pytest.mark.parametrize(
    ("exception_type", "setup"),
    [
        ("DELIVERY_DELAY", "late_delivery"),
        ("MISSING_DELIVERY_INFO", "missing_delivery"),
        ("SHIPPED_NOT_DELIVERED", "shipped_late"),
        ("IN_TRANSIT", "in_transit"),
        ("APPROVED_NOT_SHIPPED", "approved_not_shipped"),
        ("LONG_DELIVERY_DURATION", "long_delivery"),
        ("PAYMENT_MISSING", "missing_payment"),
        ("PAYMENT_UNDEFINED", "undefined_payment"),
        ("PAYMENT_ZERO_VALUE", "zero_payment"),
    ],
)
def test_exception_rules(db_session, exception_type, setup):
    order = db_session.get(Order, SAMPLE_ORDER_IDS[0])

    if setup == "late_delivery":
        order.order_status = "delivered"
        order.order_estimated_delivery_date = datetime(2018, 9, 1)
        order.order_delivered_customer_date = datetime(2018, 9, 8)
    elif setup == "missing_delivery":
        order.order_status = "delivered"
        order.order_delivered_customer_date = None
    elif setup == "shipped_late":
        order.order_status = "shipped"
        order.order_estimated_delivery_date = datetime(2018, 10, 1)
        order.order_delivered_customer_date = None
    elif setup == "in_transit":
        order.order_status = "shipped"
        order.order_estimated_delivery_date = datetime(2018, 10, 18)
        order.order_delivered_customer_date = None
    elif setup == "approved_not_shipped":
        order.order_status = "approved"
        order.order_delivered_carrier_date = None
    elif setup == "long_delivery":
        order.order_status = "delivered"
        order.order_purchase_timestamp = datetime(2018, 9, 1)
        order.order_delivered_customer_date = datetime(2018, 10, 2)
        order.order_estimated_delivery_date = datetime(2018, 10, 1)
    elif setup in {"missing_payment", "undefined_payment", "zero_payment"}:
        db_session.query(OrderPayment).filter(
            OrderPayment.order_id == order.order_id
        ).delete(synchronize_session=False)
        if setup == "undefined_payment":
            db_session.add(
                OrderPayment(
                    order_id=order.order_id,
                    payment_sequential=1,
                    payment_type="not_defined",
                    payment_installments=1,
                    payment_value=100.0,
                )
            )
        elif setup == "zero_payment":
            db_session.add(
                OrderPayment(
                    order_id=order.order_id,
                    payment_sequential=1,
                    payment_type="credit_card",
                    payment_installments=1,
                    payment_value=0,
                )
            )

    db_session.flush()
    try:
        result = evaluate_order_exceptions(db_session, order.order_id)
        types = {exception["exception_type"] for exception in result["exceptions"]}

        assert result["found"] is True
        assert result["has_exception"] is True
        assert exception_type in types
    finally:
        db_session.rollback()


def test_create_support_ticket(db_session):
    result = create_support_ticket(
        db_session,
        SAMPLE_ORDER_IDS[0],
        "delivery_delay",
        "Customer reported a late delivery.",
    )
    assert result["created"] is True
    assert result["ticket_id"].startswith("TKT-")
    ticket = db_session.get(SupportTicket, result["ticket_id"])
    assert ticket is not None
    assert ticket.order_id == SAMPLE_ORDER_IDS[0]


def test_create_ticket_missing_order(db_session):
    result = create_support_ticket(db_session, "missing-order-id-xx", "delay", "desc")
    assert result["created"] is False
