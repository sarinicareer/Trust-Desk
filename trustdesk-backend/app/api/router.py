from fastapi import APIRouter

from app.customers.router import router as customer_router
from app.orders.router import router as order_router
from app.tickets.router import router as ticket_router
from app.ai_assistant.router import router as ai_router
from app.approvals.router import router as approval_router
from app.actions.router import router as action_router


api_router = APIRouter(prefix="/api/v1")

api_router.include_router(customer_router)
api_router.include_router(order_router)
api_router.include_router(ticket_router)
api_router.include_router(ai_router)
api_router.include_router(approval_router)
api_router.include_router(action_router)