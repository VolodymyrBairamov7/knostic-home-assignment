import axios, { type AxiosResponse } from "axios";
import type { Paginated, Product } from "./types";

interface ProductFilters {
  page?: number;
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
}

interface StoreStats {
  id: number;
  name: string;
  productCount: number;
  inventoryValue: number;
}

export interface DashboardStats {
  totalProducts: number;
  totalStores: number;
  totalInventoryValue: number;
  averagePrice: number;
  categoryCounts: { category: string; count: number }[];
  storeStats: StoreStats[];
}

const api = axios.create({
  baseURL: "http://localhost:4000",
});

export const getProducts = async (filters: ProductFilters): Promise<AxiosResponse<Paginated<Product>>> => {
  const params = new URLSearchParams();
  
  if (filters?.page) params.set('page', String(filters.page));
  if (filters?.search) params.set('search', filters.search);
  if (filters?.category) params.set('category', filters.category);
  if (filters?.minPrice !== undefined) params.set('minPrice', String(filters.minPrice));
  if (filters?.maxPrice !== undefined) params.set('maxPrice', String(filters.maxPrice));
  
  return await api.get(`/products?${params.toString()}`).catch((error) => {
    throw new Error(error.response.data.message);
  });
}

export const getProductById = async (id: string): Promise<AxiosResponse<Product>> => {
  return await api.get(`/products/${id}`).catch((error) => {
    throw new Error(error.response.data.message);
  });
}

export const updateProduct = (id: string, data: Omit<Product, 'id' | 'store' | 'storeId' | 'createdAt'>): Promise<AxiosResponse<Product>> => {
  return api.put(`/products/${id}`, data).catch((error) => {
    throw new Error(error.response.data.message);
  });
}

export const getStats = async (): Promise<AxiosResponse<DashboardStats>> => {
  return await api.get(`/stats`).catch((error) => {
    throw new Error(error.response?.data?.message || 'Failed to fetch stats');
  });
}


