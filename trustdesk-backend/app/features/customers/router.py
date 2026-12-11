
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.features.customers.schemas import (
    CustomerCreate,
    CustomerResponse,
    CustomerListResponse,
)
from app.features.customers.service import CustomerService
from app.core.enums import CustomerTier

router = APIRouter(
    prefix="/customers",
    tags=["Customers"],
)


@router.post(
    "",
    response_model=CustomerResponse,
    status_code=201,
)
def create_customer(
    data: CustomerCreate,
    db: Session = Depends(get_db),
):
    try:
        return CustomerService.create_customer(db, data)

    except ValueError as exc:
        raise HTTPException(
            status_code=409,
            detail=str(exc),
        )


@router.get(
    "",
    response_model=CustomerListResponse,
)
def get_customers(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    tier: CustomerTier | None = Query(default=None),
    db: Session = Depends(get_db),
):
    customers, total = CustomerService.get_customers(
        db=db,
        skip=skip,
        limit=limit,
        tier=tier,
    )

    return {
        "customers": customers,
        "total": total,
    }


@router.get(
    "/{customer_id}",
    response_model=CustomerResponse,
)
def get_customer(
    customer_id: str,
    db: Session = Depends(get_db),
):
    try:
        return CustomerService.get_customer(
            db=db,
            customer_id=customer_id,
        )

    except LookupError as exc:
        raise HTTPException(
            status_code=404,
            detail=str(exc),
        )
