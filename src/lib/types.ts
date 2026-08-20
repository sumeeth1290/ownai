export type Role = "customer" | "restaurant" | "rider" | "admin";

export type Address = {
  id: string;
  label: string;
  line1: string;
  area: string;
  city: string;
  pincode: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  restaurantId?: string;
  phone: string;
  addresses: Address[];
};

export type RestaurantOffer = {
  tag: string;
  description: string;
};

export type Restaurant = {
  id: string;
  name: string;
  cuisines: string[];
  rating: number;
  ratingCount: number;
  deliveryMins: [number, number];
  costForTwo: number;
  image: string;
  coverImage: string;
  veg: boolean;
  promoted: boolean;
  offers: RestaurantOffer[];
  area: string;
  city: string;
  distanceKm: number;
  open: boolean;
  description: string;
  hygiene: number;
};

export type MenuItem = {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  veg: boolean;
  image: string;
  bestseller: boolean;
  rating?: number;
};

export type CartLine = {
  menuItemId: string;
  restaurantId: string;
  name: string;
  price: number;
  veg: boolean;
  qty: number;
  image: string;
};

export type OrderStatus =
  | "placed"
  | "accepted"
  | "preparing"
  | "ready"
  | "picked_up"
  | "on_the_way"
  | "delivered"
  | "cancelled";

export type PaymentMethod = "cod" | "upi" | "card";

export type Order = {
  id: string;
  userId: string;
  restaurantId: string;
  restaurantName: string;
  restaurantImage: string;
  items: CartLine[];
  status: OrderStatus;
  address: Address;
  paymentMethod: PaymentMethod;
  paymentStatus: "pending" | "paid";
  coupon?: string;
  itemTotal: number;
  deliveryFee: number;
  tax: number;
  discount: number;
  grandTotal: number;
  riderId?: string;
  riderName?: string;
  createdAt: string;
  updatedAt: string;
  etaMins: number;
  notes?: string;
};

export type Coupon = {
  code: string;
  description: string;
  minOrder: number;
  type: "flat" | "percent";
  value: number;
  maxDiscount?: number;
};

export type PublicUser = Omit<User, "password">;

export type Database = {
  users: User[];
  orders: Order[];
};
