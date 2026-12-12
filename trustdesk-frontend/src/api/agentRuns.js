import api from "./axios";

export const getAgentRuns = async (params = {}) => {
  const response = await api.get("/agent-runs/", { params });
  return response.data;
};

export const getAgentRunById = async (runId) => {
  const response = await api.get(`/agent-runs/${runId}`);
  return response.data;
};