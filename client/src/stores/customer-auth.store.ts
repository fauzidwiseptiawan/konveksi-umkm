import { create } from "zustand";
import { persist } from "zustand/middleware";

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
  isHydrated: boolean;

  setAuth: (customer: CustomerProfile, accessToken: string) => void;
  setAccessToken: (token: string) => void;
  setCustomer: (customer: CustomerProfile) => void;
  setHydrated: (hydrated: boolean) => void;
  logout: () => void;
}

export const useCustomerAuthStore = create<CustomerAuthState>()(
  persist(
    (set) => ({
      customer: null,
      accessToken: null,
      isAuthenticated: false,
      isHydrated: false,

      setAuth: (customer, accessToken) => set({ customer, accessToken, isAuthenticated: true, isHydrated: true }),

      setAccessToken: (accessToken) => set({ accessToken }),

      setCustomer: (customer) => set({ customer }),

      setHydrated: (isHydrated) => set({ isHydrated }),

      logout: () =>
        set({
          customer: null,
          accessToken: null,
          isAuthenticated: false,
          isHydrated: true,
        }),
    }),
    {
      name: "customer-auth-storage",
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
