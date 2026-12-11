
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.features.knowledge.schemas import (
    KnowledgeIngestRequest,
    KnowledgeIngestResponse,
    KnowledgeSearchRequest,
    KnowledgeSearchResponse,
)
from app.features.knowledge.service import (
    ingest_documents,
    search_knowledge,
)

router = APIRouter(prefix="/knowledge", tags=["Knowledge Base"])


@router.post(
    "/ingest",
    response_model=KnowledgeIngestResponse,
)
def ingest_knowledge_documents(
    request: KnowledgeIngestRequest,
    db: Session = Depends(get_db),
):
    return ingest_documents(db, request)


@router.post(
    "/search",
    response_model=KnowledgeSearchResponse,
)
def search_knowledge_documents(
    request: KnowledgeSearchRequest,
    db: Session = Depends(get_db),
):
    return search_knowledge(db, request)
