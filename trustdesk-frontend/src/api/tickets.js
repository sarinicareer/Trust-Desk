
import api from "./axios";

// Create a new ticket
export const createTicket = async (ticketData) => {
  const response = await api.post("/tickets", ticketData);
  return response.data;
};

// Get all tickets
export const getTickets = async (params = {}) => {
  const response = await api.get("/tickets", {
    params,
  });

  return response.data;
};

// Get one ticket by ticket ID
export const getTicketById = async (ticketId) => {
  const response = await api.get(`/tickets/${ticketId}`);
  return response.data;
};


export const generateTriage = async (ticketId) => {
  const response = await api.post(`/tickets/${ticketId}/triage`);
  return response.data;
};


export const generateDraft = async (ticketId) => {
  const response = await api.post(`/tickets/${ticketId}/draft`);
  return response.data;
};

export const sendApprovedDraft = async (draftId) => {
  const response = await api.post(`/tickets/drafts/${draftId}/send`);
  return response.data;
};

export const getPendingDrafts = async () => {
  const response = await api.get("/drafts/pending");
  return response.data;
};

export const reviewDraft = async (draftId, data) => {
  const response = await api.post(
    `/drafts/${draftId}/review`,
    data
  );
  return response.data;
};

export const editDraft = async (draftId, data) => {
  const response = await api.put(
    `/drafts/${draftId}/edit`,
    data
  );
  return response.data;
};

export const getTicketContext = async (ticketId) => {
  const response = await api.get(
    `/tickets/${ticketId}/context`
  );

  return response.data;
};