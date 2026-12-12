
import api from "./axios";

export const getCustomers = async (params = {}) => {
  const response = await api.get("/customers", { params });
  return response.data;
};

export const getCustomerById = async (customerId) => {
  const response = await api.get(`/customers/${customerId}`);
  return response.data;
};

export const createCustomer = async (customerData) => {
  const response = await api.post("/customers", customerData);
  return response.data;
};
