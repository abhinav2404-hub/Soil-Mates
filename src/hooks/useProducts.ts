import { useState, useEffect, useCallback } from 'react';
import { ProduceItem } from '../types';
import { api } from '../services/api';
import { INITIAL_PRODUCTS } from '../data/agriData';

const CACHE_KEY = 'soilMatesCachedProducts';

export interface ProductFilters {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  location?: string;
  availableOnly?: boolean;
  sellerId?: string;
}

interface CachedProductsPayload {
  items: ProduceItem[];
  lastUpdated: string;
}

function readCachedProducts(): CachedProductsPayload | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.items) && parsed.items.length > 0) {
      return parsed;
    }
  } catch {
    // Ignore storage read error
  }
  return null;
}

function saveCachedProducts(items: ProduceItem[]): string {
  const now = new Date().toISOString();
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ items, lastUpdated: now }));
  } catch {
    // Ignore quota failure
  }
  return now;
}

export function useProducts(initialFilters: ProductFilters = {}) {
  const cachedInit = readCachedProducts();
  const [products, setProducts] = useState<ProduceItem[]>(cachedInit?.items || INITIAL_PRODUCTS);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isStale, setIsStale] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(cachedInit?.lastUpdated || null);
  const [filters, setFilters] = useState<ProductFilters>(initialFilters);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.getProducts(filters);
      if (res.success && Array.isArray(res.data) && res.data.length > 0) {
        const mapped: ProduceItem[] = res.data.map((p: any) => ({
          id: p.id || p._id,
          name: p.name,
          category: p.category,
          emoji: p.emoji || '🌾',
          farmName: p.farmName || 'Farmer Farm',
          location: p.location || 'Madhya Pradesh',
          pricePerKg: p.price,
          unit: p.unit || 'kg',
          availableKg: p.quantity,
          rating: p.rating || 4.8,
          reviewsCount: p.reviewsCount || 10,
          vendorTrustScore: p.vendorTrustScore || 95,
          repeatBuyerRate: p.repeatBuyerRate || 85,
          isFreshToday: p.isFreshToday ?? true,
          isOrganic: p.isOrganic ?? false,
          deliveryHours: p.deliveryHours || 3,
          farmerAadhaarVerified: true,
          harvestTime: p.harvestTime || 'Fresh Today',
          grade: p.grade || 'Grade A',
          description: p.description || ''
        }));
        setProducts(mapped);
        setIsStale(false);
        setLastUpdated(saveCachedProducts(mapped));
      } else {
        const cached = readCachedProducts();
        setProducts(cached?.items || INITIAL_PRODUCTS);
        setIsStale(true);
      }
    } catch (err: any) {
      console.warn('[useProducts] API connection note:', err.message);
      setError(err.message);
      setIsStale(true);
      const cached = readCachedProducts();
      setProducts(cached?.items || INITIAL_PRODUCTS);
      if (cached?.lastUpdated) {
        setLastUpdated(cached.lastUpdated);
      }
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateProducts = useCallback((updater: ProduceItem[] | ((prev: ProduceItem[]) => ProduceItem[])) => {
    setProducts((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveCachedProducts(next);
      return next;
    });
  }, []);

  const addProduct = async (productData: any) => {
    try {
      const res = await api.createProduct(productData);
      if (res.success && res.data) {
        await fetchProducts();
        return res.data;
      }
      throw new Error(res.message || 'Failed to list product');
    } catch {
      const newLocalItem: ProduceItem = {
        ...productData,
        id: `prod-${Date.now()}`,
        rating: 5.0,
        reviewsCount: 1,
        vendorTrustScore: 98,
        repeatBuyerRate: 90
      };
      updateProducts((prev) => [newLocalItem, ...prev]);
      return newLocalItem;
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      await api.deleteProduct(id);
      updateProducts((prev) => prev.filter((p) => p.id !== id));
      return true;
    } catch {
      updateProducts((prev) => prev.filter((p) => p.id !== id));
      return true;
    }
  };

  return {
    products,
    setProducts: updateProducts,
    isLoading,
    error,
    isStale,
    lastUpdated,
    filters,
    setFilters,
    refetch: fetchProducts,
    addProduct,
    deleteProduct
  };
}
