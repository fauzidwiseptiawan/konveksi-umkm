import { create } from "zustand";

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  photoUrl?: string | null;
  address?: string | null;
}

interface CustomerAuthState {
  customer: CustomerProfile | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  setAuth: (customer: CustomerProfile, accessToken: string) => void;
  setAccessToken: (token: string) => void;
  setCustomer: (customer: CustomerProfile) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useCustomerAuthStore = create<CustomerAuthState>((set) => ({
  customer: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: true,

  setAuth: (customer, accessToken) =>
    set({ customer, accessToken, isAuthenticated: true, isLoading: false }),

  setAccessToken: (accessToken) => set({ accessToken }),

  setCustomer: (customer) => set({ customer }),

  setLoading: (isLoading) => set({ isLoading }),

  logout: () =>
    set({
      customer: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,
    }),
}));
