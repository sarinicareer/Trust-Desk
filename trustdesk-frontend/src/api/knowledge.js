
import api from "./axios";

// Get all knowledge documents
export const getKnowledgeDocuments = async (params = {}) => {
  const response = await api.get("/knowledge/documents", { params });
  return response.data;
};

// Get a single document
export const getKnowledgeDocument = async (documentId) => {
  const response = await api.get(
    `/knowledge/documents/${documentId}`
  );
  return response.data;
};

// Search knowledge base
export const searchKnowledge = async (data) => {
  const response = await api.post("/knowledge/search", data);
  return response.data;
};

// Ingest documents (Admin only)
export const ingestKnowledgeDocuments = async (data) => {
  const response = await api.post("/knowledge/ingest", data);
  return response.data;
};

// Get documents retrieved for a ticket
export const getTicketRetrievedDocuments = async (ticketId) => {
  const response = await api.get(
    `/knowledge/tickets/${ticketId}/documents`
  );
  return response.data;
};
