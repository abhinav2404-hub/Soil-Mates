import { API_BASE_URL, getNativeApiConfigError } from '../config/env';
import { reportClientError } from './errorReporting';

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  count?: number;
  [key: string]: any;
}

export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

interface ApiRequestOptions extends RequestInit {
  timeoutMs?: number;
}

class ApiClient {
  private getHeaders(customHeaders: Record<string, string> = {}): Record<string, string> {
    const headers: Record<string, string> = {
      ...customHeaders
    };

    const token = localStorage.getItem('soilMatesToken');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  private async request<T = any>(
    endpoint: string,
    options: ApiRequestOptions = {}
  ): Promise<ApiResponse<T>> {
    const nativeConfigError = getNativeApiConfigError();
    if (nativeConfigError) {
      throw new ApiError(nativeConfigError, 0);
    }

    const url = `${API_BASE_URL}${endpoint}`;
    const method = options.method || 'GET';
    const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const timeoutMs = options.timeoutMs ?? (endpoint.startsWith('/api/diagnosis') ? 25000 : 12000);

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      throw new ApiError('You are offline. Connect to the internet to sync live data.', 0);
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId =
      controller && timeoutMs > 0
        ? setTimeout(() => {
            controller.abort();
          }, timeoutMs)
        : null;

    try {
      const isFormData = options.body instanceof FormData;
      const headers = this.getHeaders(
        isFormData ? {} : { 'Content-Type': 'application/json' }
      );

      const { timeoutMs: _ignored, ...fetchOptions } = options;

      const response = await fetch(url, {
        ...fetchOptions,
        signal: options.signal ?? controller?.signal,
        headers: {
          ...headers,
          ...(options.headers as any)
        }
      });

      const duration = Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - startTime);
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const errorMsg =
          data.message ||
          `Request failed with status ${response.status}${response.statusText ? ` (${response.statusText})` : ''}`;

        if (response.status >= 500) {
          console.error(`[ApiClient] Error response from ${endpoint} (${duration}ms):`, errorMsg);
          if (!endpoint.startsWith('/api/errors/')) {
            void reportClientError(new Error(`API ${method} ${endpoint} failed (${response.status}): ${errorMsg}`), {
              source: 'ApiClient'
            });
          }
        } else {
          console.warn(`[ApiClient] ${response.status} from ${endpoint} (${duration}ms): ${errorMsg}`);
        }
        throw new ApiError(errorMsg, response.status);
      }

      return data;
    } catch (error: any) {
      if (error instanceof ApiError) {
        throw error;
      }
      const duration = Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - startTime);
      console.warn(`[ApiClient] Network failure for ${endpoint} after ${duration}ms:`, error?.message || error);

      if (error?.name === 'AbortError') {
        throw new ApiError('Connection timed out on a slow network. Please try again.', 0);
      }

      if (
        error?.name === 'TypeError' &&
        (error.message.includes('fetch') || error.message.includes('NetworkError') || error.message.includes('Failed'))
      ) {
        throw new ApiError('Unable to reach Soil Mates server. Please check your internet connection.', 0);
      }
      throw error;
    } finally {
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
      }
    }
  }

  // HEALTH
  async checkHealth() {
    return this.request('/api/health', { method: 'GET', timeoutMs: 6000 });
  }

  // AUTH
  async login(credentials: { email?: string; phone?: string; identifier?: string; password?: string }) {
    return this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
  }

  async logout() {
    return this.request('/api/auth/logout', { method: 'POST' });
  }

  async register(data: {
    name: string;
    email: string;
    password?: string;
    role: string;
    phone?: string;
    location?: string;
    farmDetails?: any;
    vendorDetails?: any;
  }) {
    return this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async getMe() {
    return this.request('/api/auth/me', { method: 'GET' });
  }

  async googleLogin(data: { email: string; name: string; googleId?: string; role?: string }) {
    return this.request('/api/auth/google', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // PRODUCTS
  async getProducts(params: {
    search?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    location?: string;
    availableOnly?: boolean;
    sellerId?: string;
  } = {}) {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.category && params.category !== 'all') query.append('category', params.category);
    if (params.minPrice !== undefined) query.append('minPrice', params.minPrice.toString());
    if (params.maxPrice !== undefined) query.append('maxPrice', params.maxPrice.toString());
    if (params.location) query.append('location', params.location);
    if (params.availableOnly) query.append('availableOnly', 'true');
    if (params.sellerId) query.append('sellerId', params.sellerId);

    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request(`/api/products${qs}`, { method: 'GET' });
  }

  async getProductById(id: string) {
    return this.request(`/api/products/${id}`, { method: 'GET' });
  }

  async createProduct(productData: any) {
    return this.request('/api/products', {
      method: 'POST',
      body: JSON.stringify(productData)
    });
  }

  async updateProduct(id: string, updates: any) {
    return this.request(`/api/products/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    });
  }

  async deleteProduct(id: string) {
    return this.request(`/api/products/${id}`, { method: 'DELETE' });
  }

  // ORDERS
  async createOrder(orderData: {
    items: Array<{ productId: string; quantity: number }>;
    deliveryAddress: { street: string; city: string; state?: string; pincode: string };
  }) {
    return this.request('/api/orders', {
      method: 'POST',
      body: JSON.stringify(orderData)
    });
  }

  async getOrders() {
    return this.request('/api/orders', { method: 'GET' });
  }

  async getOrderById(id: string) {
    return this.request(`/api/orders/${id}`, { method: 'GET' });
  }

  async updateOrderStatus(id: string, status: string) {
    return this.request(`/api/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
  }

  // CROP DIAGNOSIS (AI DOCTOR)
  async diagnoseCrop(formData: FormData) {
    return this.request('/api/diagnosis', {
      method: 'POST',
      body: formData,
      timeoutMs: 25000
    });
  }

  async diagnoseCropBase64(payload: { imageBase64: string; cropHint?: string }) {
    return this.request('/api/diagnosis', {
      method: 'POST',
      body: JSON.stringify(payload),
      timeoutMs: 25000
    });
  }

  diagnoseCropBase64WithProgress(
    payload: { imageBase64: string; cropHint?: string },
    callbacks?: {
      onUploadProgress?: (percent: number) => void;
      onUploadComplete?: () => void;
    }
  ): Promise<ApiResponse<any>> {
    const nativeConfigError = getNativeApiConfigError();
    if (nativeConfigError) {
      return Promise.reject(new ApiError(nativeConfigError, 0));
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return Promise.reject(
        new ApiError('You are offline. Connect to the internet to run live leaf analysis.', 0)
      );
    }

    const url = `${API_BASE_URL}/api/diagnosis`;
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', url, true);
      xhr.timeout = 25000;

      const headers = this.getHeaders({ 'Content-Type': 'application/json' });
      Object.entries(headers).forEach(([k, v]) => {
        xhr.setRequestHeader(k, v);
      });

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && event.total > 0) {
          const pct = Math.min(100, Math.max(0, Math.round((event.loaded / event.total) * 100)));
          callbacks?.onUploadProgress?.(pct);
        }
      };

      xhr.upload.onload = () => {
        callbacks?.onUploadProgress?.(100);
        callbacks?.onUploadComplete?.();
      };

      xhr.onload = () => {
        let data: any = {};
        try {
          data = JSON.parse(xhr.responseText || '{}');
        } catch {
          data = {};
        }
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(data);
        } else {
          reject(
            new ApiError(
              data.message || `Diagnosis request failed (${xhr.status})`,
              xhr.status
            )
          );
        }
      };

      xhr.onerror = () => {
        reject(new ApiError('Unable to reach Soil Mates server. Please check your internet connection.', 0));
      };

      xhr.ontimeout = () => {
        reject(new ApiError('Analysis timed out on a slow network. Please try again.', 0));
      };

      xhr.send(JSON.stringify(payload));
    });
  }

  async getDiagnosisHistory() {
    return this.request('/api/diagnosis/history', { method: 'GET' });
  }

  // MARKET RATES
  async getMarketRates() {
    return this.request('/api/market/rates', { method: 'GET' });
  }

  // REVIEWS
  async getProductReviews(productId: string) {
    return this.request(`/api/products/${productId}/reviews`, { method: 'GET' });
  }

  async addProductReview(productId: string, review: any) {
    return this.request(`/api/products/${productId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(review)
    });
  }

  // ADMIN
  async getAdminStats() {
    return this.request('/api/admin/stats', { method: 'GET' });
  }

  async getAdminUsers() {
    return this.request('/api/admin/users', { method: 'GET' });
  }

  async getAdminOrders() {
    return this.request('/api/admin/orders', { method: 'GET' });
  }
}

export const api = new ApiClient();
