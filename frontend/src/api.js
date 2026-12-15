import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000",
  headers: { "Content-Type": "application/json" }
});

export const fetchPatients = (params = {}) => api.get("/api/patients/", { params });
export const createPatient = (data) => api.post("/api/patients/", data);
export const updatePatient = (id, data) => api.put(`/api/patients/${id}/`, data);
export const removePatient = (id) => api.delete(`/api/patients/${id}/`);
export const dischargePatient = (id) => api.patch(`/api/patients/${id}/discharge/`);
