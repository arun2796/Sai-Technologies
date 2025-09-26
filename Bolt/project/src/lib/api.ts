import axios from "axios";
import {
  User,
  Client,
  Binding,
  InventoryItem,
  JobCard,
  DispatchSlip,
  Invoice,
  DeliveryLocation,
  PaymentReminder,
  AddBinding,
  CreateInventoryDto,
} from "../types";

const api = axios.create({
  baseURL: "https://api.saitechnologies.com", // Mock API endpoint
  headers: {
    "Content-Type": "application/json",
  },
});

// Mock data for demonstration
const mockUsers: User[] = [
  { id: "1", name: "Admin User", email: "admin@saitech.com", role: "admin" },
  {
    id: "2",
    name: "Production Manager",
    email: "production@saitech.com",
    role: "production_manager",
  },
  {
    id: "3",
    name: "Quotation Staff",
    email: "quotation@saitech.com",
    role: "quotation_staff",
  },
  {
    id: "4",
    name: "Accounts Team",
    email: "accounts@saitech.com",
    role: "accounts",
  },
];

const mockClients: Client[] = [
  {
    id: "1",
    name: "ABC Publishers",
    email: "contact@abcpublishers.com",
    phone: "+91-9876543210",
    address: "123 Publisher Street, Delhi",
    gstin: "07AABCU9603R1ZX",
    createdAt: new Date("2024-01-15"),
  },
  {
    id: "2",
    name: "Government Textbook Board",
    email: "procurement@gtb.gov.in",
    phone: "+91-9876543211",
    address: "456 Government Complex, Mumbai",
    gstin: "27AABCU9603R1ZY",
    createdAt: new Date("2024-02-10"),
  },
];

const mockBindingAdvice: Binding[] = [
  {
    id: "BA001",
    clientId: "1",
    client: mockClients[0],
    productSpec: {
      notebookSizes: ["A4", "A5"],
      reams: 50,
      sheets: 500,
      paperType: "70GSM",
      binding: "Perfect Binding",
      cover: "Matt Finish",
    },
    quantity: 1000,
    costBreakdown: {
      paperCost: 25000,
      laborCost: 8000,
      bindingCost: 5000,
      overhead: 2000,
      total: 40000,
    },
    status: "approved",
    createdBy: "3",
    createdAt: new Date("2024-12-01"),
    approvedAt: new Date("2024-12-02"),
    approvedBy: "1",
  },
];

const mockInventory: InventoryItem[] = [
  {
    id: "INV001",
    itemType: "paper_reel",
    name: "70GSM Paper Reel",
    reelNumber: "R2024001",
    weight: 500,
    currentStock: 1000,
    reservedStock: 200,
    availableStock: 800,
    unit: "kg",
    lastUpdated: new Date(),
  },
  {
    id: "INV002",
    itemType: "paper_sheet",
    name: "A4 Cover Sheets",
    size: "A4",
    currentStock: 5000,
    reservedStock: 1000,
    availableStock: 4000,
    unit: "pieces",
    lastUpdated: new Date(),
  },
];

// API Functions
export const authApi = {
  login: async (email: string, password: string): Promise<User> => {
    // Mock login - in real app, this would validate credentials
    const user = mockUsers.find((u) => u.email === email);
    if (!user) throw new Error("Invalid credentials");
    return user;
  },

  getCurrentUser: async (): Promise<User> => {
    return mockUsers[0]; // Return admin user for demo
  },
};

export const clientApi = {
  getAll: async (): Promise<Client[]> => {
    await new Promise((resolve) => setTimeout(resolve, 500)); // Simulate API delay
    return mockClients;
  },

  create: async (client: Omit<Client, "id" | "createdAt">): Promise<Client> => {
    const newClient: Client = {
      ...client,
      id: `CLI${Date.now()}`,
      createdAt: new Date(),
    };
    mockClients.push(newClient);
    return newClient;
  },

  update: async (id: string, updates: Partial<Client>): Promise<Client> => {
    const index = mockClients.findIndex((c) => c.id === id);
    if (index === -1) throw new Error("Client not found");
    mockClients[index] = { ...mockClients[index], ...updates };
    return mockClients[index];
  },
};

export const bindingAdviceApi = {
  getAll: async (): Promise<Binding[]> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return mockBindingAdvice;
  },

  create: async (
    advice: Omit<Binding, "id" | "createdAt" | "client">
  ): Promise<Binding> => {
    const client = mockClients.find((c) => c.id === advice.clientId);
    if (!client) throw new Error("Client not found");

    const newAdvice: Binding = {
      ...advice,
      id: `BA${String(mockBindingAdvice.length + 1).padStart(3, "0")}`,
      client,
      createdAt: new Date(),
    };
    mockBindingAdvice.push(newAdvice);
    return newAdvice;
  },

  approve: async (id: string, approvedBy: string): Promise<Binding> => {
    const index = mockBindingAdvice.findIndex((ba) => ba.id === id);
    if (index === -1) throw new Error("Binding advice not found");

    mockBindingAdvice[index] = {
      ...mockBindingAdvice[index],
      status: "approved",
      approvedAt: new Date(),
      approvedBy,
    };
    return mockBindingAdvice[index];
  },
};

export const inventoryApi = {
  getAll: async (): Promise<InventoryItem[]> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return mockInventory;
  },

  updateStock: async (
    id: string,
    quantity: number,
    operation: "add" | "deduct"
  ): Promise<InventoryItem> => {
    const index = mockInventory.findIndex((item) => item.id === id);
    if (index === -1) throw new Error("Inventory item not found");

    const item = mockInventory[index];
    const change = operation === "add" ? quantity : -quantity;

    mockInventory[index] = {
      ...item,
      currentStock: item.currentStock + change,
      availableStock: Math.max(0, item.availableStock + change),
      lastUpdated: new Date(),
    };

    return mockInventory[index];
  },
  add: async (data: CreateInventoryDto): Promise<InventoryItem> => {
    const newAdvice: InventoryItem = {
      ...data,
      id: crypto.randomUUID(), // or backend-generated
      reservedStock: 0,
      availableStock: data.currentStock,
      lastUpdated: new Date(),
    };

    mockInventory.push(newAdvice);
    return newAdvice;
  },
};

export const jobCardApi = {
  getAll: async (): Promise<JobCard[]> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return [
      {
        id: "JC001",
        bindingAdviceId: "BA001",
        bindingAdvice: mockBindingAdvice[0],
        status: "cutting",
        assignedTo: "Production Team A",
        startDate: new Date("2024-12-03"),
        inventoryDeductions: [],
        progress: {
          design: 100,
          cutting: 60,
          folding: 0,
          binding: 0,
          packing: 0,
        },
      },
    ];
  },

  create: async (bindingAdviceId: string): Promise<JobCard> => {
    const bindingAdvice = mockBindingAdvice.find(
      (ba) => ba.id === bindingAdviceId
    );
    if (!bindingAdvice) throw new Error("Binding advice not found");

    const newJobCard: JobCard = {
      id: `JC${String(Date.now()).slice(-3)}`,
      bindingAdviceId,
      bindingAdvice,
      status: "pending",
      inventoryDeductions: [],
      progress: {
        design: 0,
        cutting: 0,
        folding: 0,
        binding: 0,
        packing: 0,
      },
    };

    return newJobCard;
  },

  updateProgress: async (
    id: string,
    stage: keyof JobCard["progress"],
    progress: number
  ): Promise<JobCard> => {
    // Mock implementation - would update job card progress
    throw new Error("Not implemented in mock");
  },
};

export const dispatchApi = {
  getAll: async (): Promise<DispatchSlip[]> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return [];
  },

  create: async (
    dispatchData: Omit<
      DispatchSlip,
      "id" | "createdAt" | "jobCard" | "deliveryLocation"
    >
  ): Promise<DispatchSlip> => {
    // Mock implementation
    throw new Error("Not implemented in mock");
  },
};

export const invoiceApi = {
  getAll: async (): Promise<Invoice[]> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return [];
  },

  create: async (dispatchSlipId: string): Promise<Invoice> => {
    // Mock implementation
    throw new Error("Not implemented in mock");
  },

  sendPaymentReminder: async (
    invoiceId: string,
    type: PaymentReminder["type"]
  ): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    console.log(`Payment reminder sent for invoice ${invoiceId}`);
  },
};

export const reportsApi = {
  getBindingAdviceReport: async (filters: any) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return {
      pending: 5,
      approved: 12,
      inProgress: 8,
      completed: 25,
      totalValue: 2500000,
    };
  },

  getCuttingPlanReport: async (filters: any) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return [
      { size: "A4", totalSheets: 10000, completed: 6000, pending: 4000 },
      { size: "A5", totalSheets: 8000, completed: 8000, pending: 0 },
    ];
  },

  getDispatchReport: async (filters: any) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return {
      dispatched: 15,
      delivered: 10,
      pending: 5,
      inTransit: 3,
    };
  },

  getBillingReport: async (filters: any) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return {
      totalInvoices: 20,
      totalAmount: 1800000,
      paidAmount: 1200000,
      pendingAmount: 600000,
      overdueAmount: 150000,
    };
  },
};
