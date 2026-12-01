export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  image: string[];
  category: string;
  subCategory: string;
  sizes: string[];
  date: number;
  bestseller: boolean;
}

export interface CartItem {
  productId: string;
  size: string;
  quantity: number;
}

export interface ApiResponse {
  success: boolean;
  message?: string;
  token?: string;
  products?: Product[];
  cartData?: Record<string, Record<string, number>>;
  [key: string]: unknown;
}

export interface DeliveryAddress {
  firstName: string;
  lastName: string;
  email: string;
  street: string;
  city: string;
  state: string;
  zipcode: string;
  country: string;
  phone: string;
}

export interface StoreOrder {
  _id: string;
  items: Array<{
    productId: string;
    name: string;
    price: number;
    image: string;
    quantity: number;
    size?: string;
  }>;
  status: string;
  paymentMethod: string;
  payment: boolean;
  date: number | string;
}
