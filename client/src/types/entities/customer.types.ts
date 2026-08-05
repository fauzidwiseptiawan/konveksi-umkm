export interface CustomerOrderSummary {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  address?: string | null;
  photoUrl?: string | null;
  npwp?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  orders?: CustomerOrderSummary[];
  _count?: {
    orders?: number;
  };
}

export interface CreateCustomerInput {
  name: string;
  phone: string;
  email?: string;
  address?: string;
  npwp?: string;
  notes?: string;
}

export interface UpdateCustomerInput extends Partial<CreateCustomerInput> {}
