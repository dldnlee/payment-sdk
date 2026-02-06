import { vi } from 'vitest';

// Mock loadTossPayments
vi.mock('@tosspayments/tosspayments-sdk', () => ({
  loadTossPayments: vi.fn(),
}));

// Mock @paypal/react-paypal-js
vi.mock('@paypal/react-paypal-js', () => ({
  PayPalScriptProvider: vi.fn(({ children }) => children),
  PayPalButtons: vi.fn(() => null),
  usePayPalScriptReducer: vi.fn(() => [{ isLoaded: true, isPending: false }]),
}));
