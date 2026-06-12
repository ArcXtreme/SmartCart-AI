const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers,
    ...options,
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const error = await response.json();
      message = error.message || message;
    } catch {
      // Keep the generic message when the server returns no JSON body.
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

// Products API
export function listProducts(search = '') {
  const params = search ? `?search=${encodeURIComponent(search)}` : '';
  return request(`/products${params}`);
}

export function getProduct(id) {
  return request(`/products/${id}`);
}

export function createProduct(payload) {
  return request('/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateProduct(id, payload) {
  return request(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteProduct(id) {
  return request(`/products/${id}`, {
    method: 'DELETE',
  });
}

// Reviews API
export function getReviews(productId) {
  return request(`/products/${productId}/reviews`);
}

export function createReview(productId, payload) {
  return request(`/products/${productId}/reviews`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// Return Risk API
export function getReturnRisk(productId) {
  return request(`/products/${productId}/return-risk`);
}

// Wishlist API
export function getWishlist() {
  return request('/wishlist');
}

export function addToWishlist(productId) {
  return request(`/wishlist/${productId}`, {
    method: 'POST',
  });
}

export function removeFromWishlist(productId) {
  return request(`/wishlist/${productId}`, {
    method: 'DELETE',
  });
}

// Orders API
export function createOrder(payload) {
  return request('/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getOrders(email = '') {
  const params = email ? `?email=${encodeURIComponent(email)}` : '';
  return request(`/orders${params}`);
}

export function getAllOrders() {
  return request('/orders/all');
}

export function confirmPayment(orderId, paymentId, orderIdRef) {
  return request(`/orders/${orderId}/confirm-payment?paymentId=${paymentId}&orderIdRef=${orderIdRef}`, {
    method: 'POST',
  });
}

// Authentication API
export function login(email, password) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function signup(name, email, password) {
  return request('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
}
