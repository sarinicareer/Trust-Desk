
import api from "./axios";

export const getActions = async () => {
  const response = await api.get("/actions/");
  return response.data;
};

export const reviewAction = async (actionId, data) => {
  const response = await api.post(
    `/drafts/actions/${actionId}/review`,
    data
  );
  return response.data;
};

export const executeAction = async (actionId) => {
  const response = await api.post(
    `/actions/${actionId}/execute`
  );
  return response.data;
};

export const requestAction = async (data) => {
  const response = await api.post("/actions/request", data);
  return response.data;
};
