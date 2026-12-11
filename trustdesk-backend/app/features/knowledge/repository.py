
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.features.knowledge.model import (
    KnowledgeDocument,
    KnowledgeChunk,
)


def get_document(db: Session, doc_id: str):
    return db.get(KnowledgeDocument, doc_id)


def save_document(db: Session, document: KnowledgeDocument):
    db.add(document)
    db.flush()
    return document


def delete_document_chunks(db: Session, doc_id: str):
    db.execute(
        delete(KnowledgeChunk).where(
            KnowledgeChunk.doc_id == doc_id
        )
    )


def save_chunks(db: Session, chunks: list[KnowledgeChunk]):
    db.add_all(chunks)
    db.flush()


def get_all_chunks_with_documents(db: Session):
    statement = (
        select(KnowledgeChunk, KnowledgeDocument)
        .join(
            KnowledgeDocument,
            KnowledgeChunk.doc_id == KnowledgeDocument.doc_id,
        )
    )

    return db.execute(statement).all()
