
from datetime import datetime, timezone
import hashlib

from sqlalchemy.orm import Session

from app.features.knowledge.model import (
    KnowledgeDocument,
    KnowledgeChunk,
)
from app.features.knowledge.schemas import (
    KnowledgeIngestRequest,
    KnowledgeIngestResponse,
    KnowledgeSearchRequest,
    KnowledgeSearchResponse,
    KnowledgeSearchResult,
)
from app.features.knowledge.repository import (
    get_document,
    save_document,
    delete_document_chunks,
    save_chunks,
    get_all_chunks_with_documents,
)
from app.features.knowledge.chunking import split_text_into_chunks
from app.features.knowledge.embedding import (
    generate_document_embedding,
    generate_query_embedding,
)


def ingest_documents(
    db: Session,
    request: KnowledgeIngestRequest,
) -> KnowledgeIngestResponse:

    document_ids = []

    try:
        for item in request.documents:

            # Check if document already exists
            document = get_document(db, item.doc_id)

            if document:
                # Update existing document
                document.title = item.title
                document.content = item.content
                document.source_path = item.source_path
                document.audience = item.audience
                document.version += 1
                document.updated_at = datetime.now(timezone.utc)

                # Remove old chunks before inserting new ones
                delete_document_chunks(db, item.doc_id)

            else:
                # Create new document
                document = KnowledgeDocument(
                    doc_id=item.doc_id,
                    title=item.title,
                    content=item.content,
                    source_path=item.source_path,
                    audience=item.audience,
                    version=1,
                )

                save_document(db, document)

            # Split document content into chunks
            text_chunks = split_text_into_chunks(item.content)

            if not text_chunks:
                raise ValueError(
                    f"No chunks generated for {item.doc_id}"
                )

            chunk_records = []

            for index, chunk_text in enumerate(text_chunks):

                embedding = generate_document_embedding(chunk_text)

                checksum = hashlib.sha256(
                    chunk_text.encode("utf-8")
                ).hexdigest()

                chunk_records.append(
                    KnowledgeChunk(
                        doc_id=item.doc_id,
                        chunk_index=index,
                        content=chunk_text,
                        embedding=embedding,
                        checksum=checksum,
                    )
                )

            save_chunks(db, chunk_records)

            document_ids.append(item.doc_id)

        # Commit all documents together
        db.commit()

        return KnowledgeIngestResponse(
            ingested=len(document_ids),
            document_ids=document_ids,
        )

    except Exception:
        db.rollback()
        raise


def search_knowledge(
    db: Session,
    request: KnowledgeSearchRequest,
) -> KnowledgeSearchResponse:

    query_embedding = generate_query_embedding(request.query)

    records = get_all_chunks_with_documents(db)

    results = []

    for chunk, document in records:

        # Embeddings are normalized, so dot product = cosine similarity
        score = sum(
            a * b
            for a, b in zip(query_embedding, chunk.embedding)
        )

        results.append(
            KnowledgeSearchResult(
                doc_id=document.doc_id,
                title=document.title,
                snippet=chunk.content[:250],
                score=round(score, 4),
            )
        )

    # Highest similarity first
    results.sort(
        key=lambda result: result.score,
        reverse=True,
    )

    return KnowledgeSearchResponse(
        query=request.query,
        results=results[:request.top_k],
    )




def retrieve_relevant_chunks(
    db: Session,
    query: str,
    top_k: int = 5,
    min_score: float = 0.55,
) -> list[dict]:

    query_embedding = generate_query_embedding(query)

    records = get_all_chunks_with_documents(db)

    results = []

    for chunk, document in records:

        # Both embeddings are normalized.
        # Their dot product gives cosine similarity.
        score = sum(
            a * b
            for a, b in zip(query_embedding, chunk.embedding)
        )

        if score < min_score:
            continue

        results.append({
            "doc_id": document.doc_id,
            "title": document.title,
            "chunk_id": chunk.chunk_id,
            "content": chunk.content,
            "score": round(score, 4),
        })

    results.sort(
        key=lambda item: item["score"],
        reverse=True,
    )

    return results[:top_k]
