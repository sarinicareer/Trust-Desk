
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.features.orders.schemas import OrderResponse, OrderListResponse
from app.features.orders.service import OrderService


router = APIRouter(prefix="/orders", tags=["Orders"])


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: str,
    db: Session = Depends(get_db),
):
    try:
        return OrderService.get_order(db, order_id)
    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get(
    "/customer/{customer_id}",
    response_model=OrderListResponse,
)
def get_customer_orders(
    customer_id: str,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    try:
        orders, total = OrderService.get_customer_orders(
            db, customer_id, skip, limit
        )

        return {"orders": orders, "total": total}

    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))
