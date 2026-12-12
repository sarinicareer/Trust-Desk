
import api from "./axios";

export const getEmployees = async (params = {}) => {
  const response = await api.get("/users/employees", { params });
  return response.data;
};

export const createEmployee = async (employeeData) => {
  const response = await api.post("/users/employees", employeeData);
  return response.data;
};
