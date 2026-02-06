import type { ReactNode } from 'react';
import { PayPalScriptProvider } from '@paypal/react-paypal-js';
import type { PayPalProviderConfig } from './types';

export interface PayPalProviderProps extends PayPalProviderConfig {
  children: ReactNode;
}

/**
 * Provider component for PayPal SDK
 *
 * Wraps @paypal/react-paypal-js's PayPalScriptProvider with a simpler API.
 *
 * @example
 * ```tsx
 * function App() {
 *   return (
 *     <PayPalProvider clientId="your_client_id" currency="USD">
 *       <CheckoutPage />
 *     </PayPalProvider>
 *   );
 * }
 * ```
 */
export function PayPalProvider({
  clientId,
  currency = 'USD',
  intent = 'capture',
  vault,
  locale,
  debug,
  children,
}: PayPalProviderProps) {
  return (
    <PayPalScriptProvider
      options={{
        clientId,
        currency,
        intent,
        vault,
        locale,
        debug,
        components: 'buttons',
      }}
    >
      {children}
    </PayPalScriptProvider>
  );
}
