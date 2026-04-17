export interface Order {
  id: string;
  email: string;
  customerName: string;
  organization: string;
  chapter: string;
  crossingYear: string;
  paintingType: string;
  lineMembers: string;
  stylePreference: string;
  customText: string;
  price: number;
  status: "pending" | "generating" | "ready" | "downloaded";
  createdAt: string;
  downloadUrl?: string;
}

const globalForStore = globalThis as unknown as {
  __d9_orders?: Map<string, Order>;
};

const store: Map<string, Order> =
  globalForStore.__d9_orders ?? (globalForStore.__d9_orders = new Map());

export function generateOrderId(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `D9-${ts}-${rand}`;
}

export function createOrder(data: Omit<Order, "id" | "status" | "createdAt">): Order {
  const order: Order = {
    ...data,
    id: generateOrderId(),
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  store.set(order.id, order);
  return order;
}

export function getOrder(id: string): Order | undefined {
  return store.get(id);
}

export function getOrdersByEmail(email: string): Order[] {
  const normalized = email.trim().toLowerCase();
  return Array.from(store.values())
    .filter((o) => o.email.toLowerCase() === normalized)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function updateOrderStatus(id: string, status: Order["status"], downloadUrl?: string): Order | undefined {
  const order = store.get(id);
  if (!order) return undefined;
  order.status = status;
  if (downloadUrl) order.downloadUrl = downloadUrl;
  store.set(id, order);
  return order;
}
