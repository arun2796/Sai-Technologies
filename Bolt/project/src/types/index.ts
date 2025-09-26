export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "production_manager" | "quotation_staff" | "accounts";
  avatar?: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  gstin?: string;
  createdAt: Date;
}

export interface ProductSpec {
  notebookSizes: string[];
  reams: number;
  sheets: number;
  paperType: string;
  binding: string;
  cover: string;
}

export interface Binding {
  id: string;
  clientId: string;
  client?: Client;
  productSpec?: ProductSpec;
  quantity: number;
  costBreakdown: {
    paperCost: number;
    laborCost: number;
    bindingCost: number;
    overhead: number;
    total: number;
  };
  status: "pending" | "approved" | "rejected" | "in_progress" | "completed";
  createdBy: string;
  createdAt: Date;
  approvedAt?: Date;
  approvedBy?: string;
  notes?: string;
}

export interface AddBinding {
  id: string;
  clientId: string;

  quantity: number;
  costBreakdown: {
    paperCost: number;
    laborCost: number;
    bindingCost: number;
    overhead: number;
    total: number;
  };
  status: "pending" | "approved" | "rejected" | "in_progress" | "completed";
  createdBy: string;

  approvedAt?: Date;
  approvedBy?: string;
  notes?: string;
}
export interface InventoryItem {
  id: string;
  itemType: "paper_reel" | "paper_sheet" | "notebook_size";
  name: string;
  reelNumber?: string;
  weight?: number;
  size?: string;
  currentStock: number;
  reservedStock: number;
  availableStock: number;
  unit: string;
  lastUpdated?: Date;
}
export interface CreateInventoryDto {
  itemType: "paper_reel" | "paper_sheet" | "notebook_size";
  name: string;
  reelNumber?: string;
  weight?: number;
  size?: string;
  currentStock: number;
  unit: string;
}

export interface JobCard {
  id: string;
  bindingAdviceId: string;
  bindingAdvice: Binding;
  status:
    | "pending"
    | "design"
    | "cutting"
    | "folding"
    | "binding"
    | "packing"
    | "completed";
  assignedTo?: string;
  startDate?: Date;
  completionDate?: Date;
  inventoryDeductions: {
    itemId: string;
    quantity: number;
    timestamp: Date;
  }[];
  progress: {
    design: number;
    cutting: number;
    folding: number;
    binding: number;
    packing: number;
  };
}

export interface DeliveryLocation {
  id: string;
  name: string;
  address: string;
  contactPerson: string;
  phone: string;
}

export interface DispatchSlip {
  id: string;
  jobCardId: string;
  jobCard: JobCard;
  deliveryLocationId: string;
  deliveryLocation: DeliveryLocation;
  transporterId?: string;
  cartonDetails: {
    cartonNumber: string;
    notebookDetails: string;
    quantity: number;
  }[];
  status: "prepared" | "dispatched" | "in_transit" | "delivered";
  dispatchDate?: Date;
  deliveryDate?: Date;
  createdAt: Date;
}

export interface Invoice {
  id: string;
  dispatchSlipId: string;
  dispatchSlip: DispatchSlip;
  invoiceNumber: string;
  items: {
    description: string;
    quantity: number;
    rate: number;
    amount: number;
  }[];
  subtotal: number;
  tax: number;
  total: number;
  paymentStatus: "pending" | "partial" | "paid" | "overdue";
  paymentDueDate: Date;
  paidAmount: number;
  createdAt: Date;
  emailSent: boolean;
}

export interface PaymentReminder {
  id: string;
  invoiceId: string;
  type: "polite" | "overdue" | "final";
  sentAt: Date;
  recipientEmail: string;
}

export interface Report {
  id: string;
  type:
    | "binding_advice"
    | "cutting_plan"
    | "job_progress"
    | "dispatch"
    | "billing";
  title: string;
  data: any;
  filters: Record<string, any>;
  generatedAt: Date;
  generatedBy: string;
}
