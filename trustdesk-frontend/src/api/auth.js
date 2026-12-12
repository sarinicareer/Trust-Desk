
import api from "./axios";

export const customerLogin = async (credentials) => {
  const response = await api.post(
    "/auth/customer/login",
    credentials
  );

  return response.data;
};

export const employeeLogin = async (credentials) => {
  const response = await api.post(
    "/auth/employee/login",
    credentials
  );

  return response.data;
};
