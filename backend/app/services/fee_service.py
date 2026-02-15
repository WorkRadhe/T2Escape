"""Fee calculation from fee_types - used for package, hotel, ticket, car."""
from decimal import Decimal
from typing import Any
from app.database import get_supabase


def get_fee_types(product_type: str | None = None) -> list[dict]:
    """Get active fee types, optionally filtered by product_type (applicable_to contains it)."""
    supabase = get_supabase()
    query = supabase.table("fee_types").select("*").eq("is_active", True).order("sort_order")
    result = query.execute()
    rows = result.data or []
    if product_type:
        rows = [r for r in rows if r.get("applicable_to") and product_type in r.get("applicable_to", [])]
    return rows


def compute_fee_breakdown(base_price: float | Decimal, product_type: str, fees: list[dict] | None = None) -> tuple[list[dict], float]:
    """
    Compute fee amounts for a base price and product type.
    Returns (list of {name, amount}, total).
    Pass fees to avoid repeated DB calls when computing for many items.
    """
    if fees is None:
        fees = get_fee_types(product_type)
    base = float(base_price)
    breakdown = []
    total_fees = 0.0
    for f in fees:
        fee_kind = f.get("fee_kind") or "percent"
        value = float(f.get("value") or 0)
        if fee_kind == "percent":
            amount = round(base * value / 100, 2)
        else:
            amount = value
        total_fees += amount
        breakdown.append({"name": f.get("name"), "amount": amount})
    total = round(base + total_fees, 2)
    return breakdown, total
