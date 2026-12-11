
import api from "./api";

// Obtener solicitudes disponibles para técnicos
export const getAvailableServiceRequests = async () => {
  const response = await api.get("/service-requests/available");
  return response.data;
};

// Aceptar una solicitud disponible
export const acceptServiceRequest = async (id) => {
  const response = await api.patch(
    `/service-requests/${id}/accept`
  );
  return response.data;
};

// Rechazar una solicitud asignada al técnico
export const rejectServiceRequest = async (id) => {
  const response = await api.patch(
    `/service-requests/${id}/reject`
  );
  return response.data;
};

// Trabajos realmente asignados al técnico autenticado (URBAN-74).
export const getAssignedServiceRequests = async () => {
  const response = await api.get("/service-requests/assigned");
  return response.data;
};

// Cambiar una solicitud asignada de ACEPTADA a EN_PROGRESO.
export const startServiceRequest = async (id) => {
  const response = await api.patch(`/service-requests/${id}/start`);
  return response.data;
};

// Completar una solicitud asignada desde ACEPTADA o EN_PROGRESO.
export const completeServiceRequest = async (id) => {
  const response = await api.patch(`/service-requests/${id}/complete`);
  return response.data;
};
