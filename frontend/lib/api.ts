import axios from 'axios';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8085';
const AI_URL = process.env.NEXT_PUBLIC_AI_URL || 'http://localhost:8000';

export interface Train {
  id: number;
  trainNumber: string;
  name: string;
  sourceStation: string;
  destinationStation: string;
  departureTime: string;
  arrivalTime: string;
  duration?: string;
  classes?: string;
  totalSeats: number;
  fare: number;
}

export interface Reservation {
  id: number;
  reservationCode: string;
  train: Train;
  passengerName: string;
  seatClass: string;
  status: string;
  createdAt: string;
  cancelledAt?: string;
}

export const trainApi = {
  getAll: async (): Promise<Train[]> => {
    const res = await axios.get(`${BACKEND_URL}/api/trains`);
    return res.data;
  },

  search: async (source: string, destination: string): Promise<Train[]> => {
    const res = await axios.get(`${BACKEND_URL}/api/trains/search`, {
      params: { source, destination }
    });
    return res.data;
  },

  getById: async (id: number): Promise<Train> => {
    const res = await axios.get(`${BACKEND_URL}/api/trains/${id}`);
    return res.data;
  },

  checkAvailability: async (id: number): Promise<any> => {
    const res = await axios.get(`${BACKEND_URL}/api/trains/${id}/availability`);
    return res.data;
  }
};

export const reservationApi = {
  create: async (data: { trainId: number; passengerName: string; seatClass: string }): Promise<Reservation> => {
    const res = await axios.post(`${BACKEND_URL}/api/reservations`, data);
    return res.data;
  },

  getByCode: async (code: string): Promise<Reservation> => {
    const res = await axios.get(`${BACKEND_URL}/api/reservations/${code}`);
    return res.data;
  },

  getAll: async (): Promise<Reservation[]> => {
    const res = await axios.get(`${BACKEND_URL}/api/reservations`);
    return res.data;
  },

  cancel: async (code: string): Promise<Reservation> => {
    const res = await axios.post(`${BACKEND_URL}/api/reservations/${code}/cancel`);
    return res.data;
  }
};

export const aiApi = {
  chat: async (prompt: string): Promise<{ reply: string; model?: string }> => {
    const res = await axios.post(`${AI_URL}/assistant`, { prompt });
    return res.data;
  },

  health: async (): Promise<{ status: string }> => {
    const res = await axios.get(`${AI_URL}/health`);
    return res.data;
  }
};

