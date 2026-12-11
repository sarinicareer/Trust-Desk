
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.features.orders.schemas import OrderResponse, OrderListResponse
from app.features.orders.service import OrderService
from app.core.enums import OrderStatus, PaymentStatus

router = APIRouter(prefix="/orders", tags=["Orders"])


@router.get(
    "",
    response_model=OrderListResponse,
)
def get_all_orders(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    status: OrderStatus | None = Query(default=None),
    payment_status: PaymentStatus | None = Query(default=None),
    db: Session = Depends(get_db),
):
    orders, total = OrderService.get_all_orders(
        db=db,
        skip=skip,
        limit=limit,
        status=status,
        payment_status=payment_status,
    )

    return {"orders": orders, "total": total}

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
    status: OrderStatus | None = Query(default=None),
    payment_status: PaymentStatus | None = Query(default=None),
    db: Session = Depends(get_db),
):
    try:
        orders, total = OrderService.get_customer_orders(
            db=db,
            customer_id=customer_id,
            skip=skip,
            limit=limit,
            status=status,
            payment_status=payment_status,
        )

        return {"orders": orders, "total": total}

    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))