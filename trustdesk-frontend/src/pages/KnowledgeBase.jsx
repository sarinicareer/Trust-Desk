
import { useEffect, useState } from "react";
import {
  BookOpen,
  Search,
  FileText,
  RefreshCw,
  X,
  ChevronLeft,
  ChevronRight,
  Database,
  Upload,
  Plus,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import {
  getKnowledgeDocuments,
  getKnowledgeDocument,
  searchKnowledge,
  getTicketRetrievedDocuments,
  ingestKnowledgeDocuments,
} from "../api/knowledge";

import "./KnowledgeBase.css";

function KnowledgeBase() {
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";

  // Document Library
  const [documents, setDocuments] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Semantic Search
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  // Document Viewer
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [documentLoading, setDocumentLoading] = useState(false);

  // Ticket Retrieval
  const [ticketId, setTicketId] = useState("");
  const [ticketRuns, setTicketRuns] = useState([]);
  const [ticketLoading, setTicketLoading] = useState(false);
  const [ticketError, setTicketError] = useState("");
  const [searchedTicketId, setSearchedTicketId] = useState("");

  // Document Ingestion
  const [ingestForm, setIngestForm] = useState({
    doc_id: "",
    title: "",
    source_path: "",
    audience: "support_agent",
    content: "",
  });

  const [ingestLoading, setIngestLoading] = useState(false);
  const [ingestError, setIngestError] = useState("");
  const [ingestSuccess, setIngestSuccess] = useState("");

  const pageSize = 10;

  // ----------------------------------
  // Fetch Documents
  // ----------------------------------

  const fetchDocuments = async (pageNumber = page) => {
    try {
      setLoading(true);
      setError("");

      const response = await getKnowledgeDocuments({
        skip: pageNumber * pageSize,
        limit: pageSize,
      });

      setDocuments(response.documents || []);
      setTotal(response.total || 0);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to load knowledge documents."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [page]);

  // ----------------------------------
  // Semantic Search
  // ----------------------------------

  const handleSearch = async (event) => {
    event.preventDefault();

    if (!query.trim()) {
      setSearchError("Please enter a search query.");
      return;
    }

    try {
      setSearchLoading(true);
      setSearchError("");
      setSearchResults([]);

      const response = await searchKnowledge({
        query: query.trim(),
        top_k: 5,
      });

      setSearchResults(response.results || []);
    } catch (err) {
      setSearchError(
        err.response?.data?.detail ||
          "Knowledge search failed."
      );
    } finally {
      setSearchLoading(false);
    }
  };

  // ----------------------------------
  // View Document
  // ----------------------------------

  const handleViewDocument = async (documentId) => {
    try {
      setDocumentLoading(true);
      setSelectedDocument(null);

      const response = await getKnowledgeDocument(documentId);

      setSelectedDocument(response);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to load document."
      );
    } finally {
      setDocumentLoading(false);
    }
  };

  // ----------------------------------
  // Ticket Retrieval History
  // ----------------------------------

  const handleTicketRetrieval = async (event) => {
    event.preventDefault();

    if (!ticketId.trim()) {
      setTicketError("Please enter a ticket ID.");
      return;
    }

    try {
      setTicketLoading(true);
      setTicketError("");
      setTicketRuns([]);

      setSearchedTicketId(ticketId.trim());

      const response = await getTicketRetrievedDocuments(
        ticketId.trim()
      );

      setTicketRuns(response.runs || []);
    } catch (err) {
      setTicketError(
        err.response?.data?.detail ||
          "Failed to retrieve ticket documents."
      );
    } finally {
      setTicketLoading(false);
    }
  };

  // ----------------------------------
  // Document Ingestion
  // ----------------------------------

  const handleIngestChange = (event) => {
    const { name, value } = event.target;

    setIngestForm((current) => ({
      ...current,
      [name]: value,
    }));

    setIngestError("");
    setIngestSuccess("");
  };

  const handleIngest = async (event) => {
    event.preventDefault();

    if (!isAdmin) {
      setIngestError("Only admins can ingest documents.");
      return;
    }

    const cleanedForm = {
      doc_id: ingestForm.doc_id.trim(),
      title: ingestForm.title.trim(),
      source_path: ingestForm.source_path.trim(),
      audience: ingestForm.audience.trim(),
      content: ingestForm.content.trim(),
    };

    if (
      !cleanedForm.doc_id ||
      !cleanedForm.title ||
      !cleanedForm.source_path ||
      !cleanedForm.audience ||
      !cleanedForm.content
    ) {
      setIngestError("Please fill in all document fields.");
      return;
    }

    try {
      setIngestLoading(true);
      setIngestError("");
      setIngestSuccess("");

      const response = await ingestKnowledgeDocuments({
        documents: [cleanedForm],
      });

      setIngestSuccess(
        `Successfully ingested ${response.ingested} document(s).`
      );

      setIngestForm({
        doc_id: "",
        title: "",
        source_path: "",
        audience: "support_agent",
        content: "",
      });

      // Refresh library and return to first page
      setPage(0);
      await fetchDocuments(0);
    } catch (err) {
      setIngestError(
        err.response?.data?.detail ||
          "Failed to ingest document."
      );
    } finally {
      setIngestLoading(false);
    }
  };

  // ----------------------------------
  // Helpers
  // ----------------------------------

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString();
  };

  const totalPages = Math.ceil(total / pageSize);

  // ----------------------------------
  // UI
  // ----------------------------------

  return (
    <div className="knowledge-page">

      {/* Page Heading */}

      <div className="page-heading">
        <div>
          <p className="page-eyebrow">
            AI KNOWLEDGE MANAGEMENT
          </p>

          <h1>Knowledge Base</h1>

          <p className="page-description">
            Manage knowledge documents and search information
            used by the TrustDesk AI assistant.
          </p>
        </div>

        <button
          className="secondary-button"
          onClick={() => fetchDocuments()}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Document Statistics */}

      <div className="knowledge-summary">
        <div className="knowledge-summary-icon">
          <Database size={23} />
        </div>

        <div>
          <span>Total Documents</span>
          <h2>{total}</h2>
        </div>
      </div>

      {/* Admin Document Ingestion */}

      {isAdmin && (
        <section className="content-card knowledge-ingest-card">

          <div className="section-heading">
            <div>
              <h2>Ingest Knowledge Document</h2>
              <p>
                Add a new document to the AI knowledge base.
              </p>
            </div>

            <Upload size={21} />
          </div>

          <form
            className="knowledge-ingest-form"
            onSubmit={handleIngest}
          >

            <div className="knowledge-form-grid">

              <div className="knowledge-form-field">
                <label htmlFor="doc_id">
                  Document ID
                </label>

                <input
                  id="doc_id"
                  name="doc_id"
                  value={ingestForm.doc_id}
                  onChange={handleIngestChange}
                  placeholder="KB-REFUND-001"
                  required
                />
              </div>

              <div className="knowledge-form-field">
                <label htmlFor="title">
                  Document Title
                </label>

                <input
                  id="title"
                  name="title"
                  value={ingestForm.title}
                  onChange={handleIngestChange}
                  placeholder="Refund Policy"
                  required
                />
              </div>

              <div className="knowledge-form-field">
                <label htmlFor="source_path">
                  Source Path
                </label>

                <input
                  id="source_path"
                  name="source_path"
                  value={ingestForm.source_path}
                  onChange={handleIngestChange}
                  placeholder="knowledge_base/refund_policy.md"
                  required
                />
              </div>

              <div className="knowledge-form-field">
                <label htmlFor="audience">
                  Audience
                </label>

                <input
                  id="audience"
                  name="audience"
                  value={ingestForm.audience}
                  onChange={handleIngestChange}
                  placeholder="support_agent"
                  required
                />
              </div>

            </div>

            <div className="knowledge-form-field">
              <label htmlFor="content">
                Markdown Content
              </label>

              <textarea
                id="content"
                name="content"
                rows={9}
                value={ingestForm.content}
                onChange={handleIngestChange}
                placeholder={`# Refund Policy

Enter your knowledge document content here...`}
                required
              />
            </div>

            {ingestError && (
              <p className="knowledge-error">
                {ingestError}
              </p>
            )}

            {ingestSuccess && (
              <p className="knowledge-success">
                {ingestSuccess}
              </p>
            )}

            <div className="knowledge-ingest-footer">
              <button
                type="submit"
                className="primary-button"
                disabled={ingestLoading}
              >
                <Plus size={17} />
                {ingestLoading
                  ? "Ingesting..."
                  : "Ingest Document"}
              </button>
            </div>

          </form>
        </section>
      )}

      {/* Semantic Search */}

      <section className="content-card knowledge-search-card">

        <div className="section-heading">
          <div>
            <h2>Semantic Search</h2>
            <p>
              Find relevant knowledge using natural language.
            </p>
          </div>

          <Search size={21} />
        </div>

        <form
          className="knowledge-search-form"
          onSubmit={handleSearch}
        >
          <input
            type="text"
            placeholder="Example: What is the refund policy?"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />

          <button
            type="submit"
            className="primary-button"
            disabled={searchLoading}
          >
            <Search size={16} />
            {searchLoading ? "Searching..." : "Search"}
          </button>
        </form>

        {searchError && (
          <p className="knowledge-error">
            {searchError}
          </p>
        )}

        {searchResults.length > 0 && (
          <div className="knowledge-results">

            <h3>
              Search Results ({searchResults.length})
            </h3>

            {searchResults.map((result, index) => (
              <div
                className="knowledge-result"
                key={`${result.doc_id}-${index}`}
              >
                <div className="knowledge-result-top">
                  <div>
                    <strong>{result.title}</strong>
                    <span>{result.doc_id}</span>
                  </div>

                  <span className="similarity-score">
                    {(result.score * 100).toFixed(1)}%
                  </span>
                </div>

                <p>{result.snippet}</p>

                <button
                  type="button"
                  className="text-button"
                  onClick={() =>
                    handleViewDocument(result.doc_id)
                  }
                >
                  View document
                </button>
              </div>
            ))}

          </div>
        )}

      </section>

      {/* Ticket Retrieval History */}

      <section className="content-card knowledge-ticket-card">

        <div className="section-heading">
          <div>
            <h2>Ticket Retrieval History</h2>
            <p>
              View knowledge documents retrieved during AI processing.
            </p>
          </div>

          <BookOpen size={21} />
        </div>

        <form
          className="knowledge-search-form"
          onSubmit={handleTicketRetrieval}
        >
          <input
            type="text"
            placeholder="Enter ticket ID (e.g. tkt_9001)"
            value={ticketId}
            onChange={(event) => setTicketId(event.target.value)}
          />

          <button
            type="submit"
            className="primary-button"
            disabled={ticketLoading}
          >
            {ticketLoading
              ? "Loading..."
              : "View Retrieval"}
          </button>
        </form>

        {ticketError && (
          <p className="knowledge-error">
            {ticketError}
          </p>
        )}

        {!ticketLoading &&
          searchedTicketId &&
          !ticketError && (
            <div className="ticket-retrieval-results">

              <h3>
                Retrieval History: {searchedTicketId}
              </h3>

              {ticketRuns.length === 0 ? (
                <div className="knowledge-empty">
                  <Database size={26} />

                  <strong>
                    No retrieval history found
                  </strong>

                  <span>
                    No agent runs with retrieved documents were found.
                  </span>
                </div>
              ) : (
                ticketRuns.map((run) => (
                  <div
                    className="ticket-run-card"
                    key={run.run_id}
                  >

                    <div className="ticket-run-header">
                      <div>
                        <strong>
                          {run.run_type.replaceAll("_", " ")}
                        </strong>

                        <span>
                          Run ID: {run.run_id}
                        </span>
                      </div>

                      <span className="ticket-run-date">
                        {formatDate(run.created_at)}
                      </span>
                    </div>

                    <div className="ticket-run-documents">

                      <strong>
                        Retrieved Documents ({run.documents.length})
                      </strong>

                      {run.documents.length === 0 ? (
                        <p>
                          No documents retrieved for this run.
                        </p>
                      ) : (
                        run.documents.map((document) => (
                          <div
                            className="ticket-retrieved-document"
                            key={document.doc_id}
                          >
                            <div>
                              <FileText size={17} />

                              <div>
                                <strong>
                                  {document.title}
                                </strong>

                                <span>
                                  {document.doc_id} · Version{" "}
                                  {document.version}
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              className="text-button"
                              onClick={() =>
                                handleViewDocument(document.doc_id)
                              }
                            >
                              View
                            </button>
                          </div>
                        ))
                      )}

                    </div>

                  </div>
                ))
              )}

            </div>
          )}

      </section>

      {/* Document Library */}

      <section className="content-card knowledge-documents-card">

        <div className="section-heading">
          <div>
            <h2>Document Library</h2>
            <p>All available knowledge documents.</p>
          </div>

          <span className="document-count">
            {total} Documents
          </span>
        </div>

        {error && (
          <p className="knowledge-error">
            {error}
          </p>
        )}

        {loading ? (
          <div className="knowledge-empty">
            Loading documents...
          </div>
        ) : documents.length === 0 ? (
          <div className="knowledge-empty">
            <BookOpen size={30} />

            <strong>No documents found</strong>

            <span>
              Ingest documents to populate the Knowledge Base.
            </span>
          </div>
        ) : (
          <>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Document</th>
                    <th>Document ID</th>
                    <th>Audience</th>
                    <th>Version</th>
                    <th>Updated At</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {documents.map((document) => (
                    <tr key={document.doc_id}>

                      <td>
                        <div className="knowledge-document-title">
                          <FileText size={17} />
                          {document.title}
                        </div>
                      </td>

                      <td className="ticket-id">
                        {document.doc_id}
                      </td>

                      <td>{document.audience}</td>

                      <td>v{document.version}</td>

                      <td>
                        {formatDate(document.updated_at)}
                      </td>

                      <td>
                        <button
                          type="button"
                          className="text-button"
                          onClick={() =>
                            handleViewDocument(document.doc_id)
                          }
                        >
                          View
                        </button>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="knowledge-pagination">

              <span>
                Showing {page * pageSize + 1}–
                {Math.min((page + 1) * pageSize, total)} of {total}
              </span>

              <div>
                <button
                  className="icon-button"
                  disabled={page === 0}
                  onClick={() =>
                    setPage((current) => current - 1)
                  }
                >
                  <ChevronLeft size={18} />
                </button>

                <span>
                  Page {page + 1} of {Math.max(totalPages, 1)}
                </span>

                <button
                  className="icon-button"
                  disabled={page + 1 >= totalPages}
                  onClick={() =>
                    setPage((current) => current + 1)
                  }
                >
                  <ChevronRight size={18} />
                </button>
              </div>

            </div>

          </>
        )}

      </section>

      {/* Document Viewer Modal */}

      {(selectedDocument || documentLoading) && (
        <div className="knowledge-modal-overlay">

          <div className="knowledge-modal">

            <div className="knowledge-modal-header">

              <div>
                <p>KNOWLEDGE DOCUMENT</p>

                <h2>
                  {selectedDocument?.title ||
                    "Loading document..."}
                </h2>
              </div>

              <button
                className="icon-button"
                onClick={() => setSelectedDocument(null)}
              >
                <X size={20} />
              </button>

            </div>

            {documentLoading ? (
              <div className="knowledge-empty">
                Loading document...
              </div>
            ) : (
              <>

                <div className="knowledge-document-meta">
                  <span>
                    {selectedDocument.doc_id}
                  </span>

                  <span>
                    Version {selectedDocument.version}
                  </span>

                  <span>
                    {selectedDocument.audience}
                  </span>
                </div>

                <pre className="knowledge-document-content">
                  {selectedDocument.content}
                </pre>

              </>
            )}

          </div>

        </div>
      )}

    </div>
  );
}

export default KnowledgeBase;
