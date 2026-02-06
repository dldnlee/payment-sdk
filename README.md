# Payment SDK

A private TypeScript/React package providing hooks and components for integrating **Toss Payments** and **PayPal** payment systems.

## Table of Contents

- [Installation](#installation)
- [Quick Start](#quick-start)
- [Toss Payments](#toss-payments)
  - [Widget Integration (Recommended)](#widget-integration-recommended)
  - [Payment Window Integration](#payment-window-integration)
  - [Handling Payment Results](#handling-payment-results)
- [PayPal](#paypal)
  - [Basic Integration](#basic-integration)
  - [Button Customization](#button-customization)
- [API Reference](#api-reference)
  - [Toss Widget API](#toss-widget-api)
  - [Toss Payment Window API](#toss-payment-window-api)
  - [PayPal API](#paypal-api)
- [Types](#types)
- [Error Handling](#error-handling)

---

## Installation

```bash
npm install payment-sdk
```

### Peer Dependencies

Install the payment SDKs you need:

```bash
# For Toss Payments
npm install @tosspayments/tosspayments-sdk

# For PayPal
npm install @paypal/react-paypal-js

# React (required)
npm install react
```

---

## Quick Start

### Toss Payments (Widget)

```tsx
import { TossWidgetProvider, useTossWidget } from 'payment-sdk/toss';

function App() {
  return (
    <TossWidgetProvider
      clientKey="test_gck_xxx"
      customerKey="customer_123"
      initialAmount={{ value: 50000 }}
    >
      <CheckoutPage />
    </TossWidgetProvider>
  );
}

function CheckoutPage() {
  const { isReady, renderPaymentMethods, renderAgreement, requestPayment } = useTossWidget();

  useEffect(() => {
    if (isReady) {
      renderPaymentMethods({ selector: '#payment-methods' });
      renderAgreement({ selector: '#agreement' });
    }
  }, [isReady]);

  return (
    <div>
      <div id="payment-methods" />
      <div id="agreement" />
      <button onClick={() => requestPayment({
        orderId: 'order_123',
        orderName: 'Product',
        successUrl: `${location.origin}/success`,
        failUrl: `${location.origin}/fail`,
      })}>
        Pay
      </button>
    </div>
  );
}
```

### PayPal

```tsx
import { PayPalProvider, usePayPalButtons } from 'payment-sdk/paypal';

function App() {
  return (
    <PayPalProvider clientId="your_client_id" currency="USD">
      <CheckoutPage />
    </PayPalProvider>
  );
}

function CheckoutPage() {
  const { ButtonsComponent, isLoaded } = usePayPalButtons({
    createOrder: async () => {
      const res = await fetch('/api/orders', { method: 'POST' });
      return (await res.json()).id;
    },
    onApprove: async (data) => {
      await fetch(`/api/orders/${data.orderID}/capture`, { method: 'POST' });
    },
  });

  if (!isLoaded) return <div>Loading...</div>;
  return <ButtonsComponent />;
}
```

---

## Toss Payments

Toss Payments offers two integration methods:

| Method | Use Case | User Experience |
|--------|----------|-----------------|
| **Widget** | Embedded checkout | Payment UI rendered directly in your page |
| **Payment Window** | Popup checkout | Opens Toss Payments popup/redirect |

### Widget Integration (Recommended)

The widget renders payment method buttons and agreement UI directly in your page.

#### 1. Setup Provider

```tsx
import { TossWidgetProvider } from 'payment-sdk/toss';

function App() {
  return (
    <TossWidgetProvider
      clientKey="test_gck_xxx"      // Widget client key (starts with gck)
      customerKey="customer_123"     // Unique customer identifier
      initialAmount={{ value: 50000, currency: 'KRW' }}
    >
      {children}
    </TossWidgetProvider>
  );
}
```

#### 2. Render Payment UI

```tsx
import { useTossWidget } from 'payment-sdk/toss';

function CheckoutPage() {
  const {
    isReady,
    error,
    renderPaymentMethods,
    renderAgreement,
    requestPayment,
    updateAmount,
  } = useTossWidget();

  // Render widgets when ready
  useEffect(() => {
    if (!isReady) return;

    renderPaymentMethods({ selector: '#payment-methods' });
    renderAgreement({ selector: '#agreement' });
  }, [isReady, renderPaymentMethods, renderAgreement]);

  // Handle dynamic price changes
  const handleQuantityChange = async (newTotal: number) => {
    await updateAmount({ value: newTotal });
  };

  const handlePayment = async () => {
    try {
      await requestPayment({
        orderId: `order_${Date.now()}`,
        orderName: 'Premium Subscription',
        successUrl: `${window.location.origin}/payment/success`,
        failUrl: `${window.location.origin}/payment/fail`,
        customerEmail: 'user@example.com',
        customerName: 'John Doe',
      });
    } catch (err) {
      console.error('Payment failed:', err);
    }
  };

  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      <h2>Select Payment Method</h2>
      <div id="payment-methods" />

      <h2>Terms & Conditions</h2>
      <div id="agreement" />

      <button onClick={handlePayment} disabled={!isReady}>
        Pay Now
      </button>
    </div>
  );
}
```

### Payment Window Integration

For a popup-based payment flow (legacy approach):

#### 1. Setup Provider

```tsx
import { TossPaymentProvider } from 'payment-sdk/toss';

function App() {
  return (
    <TossPaymentProvider
      clientKey="test_ck_xxx"        // Standard client key (starts with ck)
      customerKey="customer_123"
    >
      {children}
    </TossPaymentProvider>
  );
}
```

#### 2. Request Payment

```tsx
import { useTossPayment } from 'payment-sdk/toss';

function CheckoutPage() {
  const { requestPayment, isReady, error } = useTossPayment();

  const handleCardPayment = async () => {
    await requestPayment({
      method: 'CARD',
      amount: 50000,
      orderId: `order_${Date.now()}`,
      orderName: 'Product Name',
      successUrl: `${window.location.origin}/success`,
      failUrl: `${window.location.origin}/fail`,
    });
  };

  const handleKakaoPayment = async () => {
    await requestPayment({
      method: 'CARD',
      amount: 50000,
      orderId: `order_${Date.now()}`,
      orderName: 'Product Name',
      successUrl: `${window.location.origin}/success`,
      failUrl: `${window.location.origin}/fail`,
      flowMode: 'DIRECT',
      easyPay: 'KAKAOPAY',
    });
  };

  return (
    <div>
      <button onClick={handleCardPayment} disabled={!isReady}>
        Pay with Card
      </button>
      <button onClick={handleKakaoPayment} disabled={!isReady}>
        Pay with KakaoPay
      </button>
    </div>
  );
}
```

### Handling Payment Results

After payment, users are redirected to your `successUrl` or `failUrl`. Parse the results:

```tsx
import { useTossPaymentResult } from 'payment-sdk/toss';

// pages/payment/success.tsx
function PaymentSuccessPage() {
  const expectedAmount = 50000; // Get from your session/state
  const result = useTossPaymentResult(expectedAmount);

  useEffect(() => {
    if (result.paymentKey && result.isValid) {
      // Send to backend for confirmation
      confirmPayment({
        paymentKey: result.paymentKey,
        orderId: result.orderId,
        amount: result.amount,
      });
    }
  }, [result]);

  if (!result.isValid) {
    return <div>Payment amount mismatch - possible tampering detected</div>;
  }

  return <div>Payment successful! Confirming...</div>;
}

// pages/payment/fail.tsx
function PaymentFailPage() {
  const result = useTossPaymentResult();

  if (result.isFailure) {
    return (
      <div>
        <h1>Payment Failed</h1>
        <p>Error: {result.failureMessage}</p>
        <p>Code: {result.failureCode}</p>
      </div>
    );
  }

  return <div>Unknown error</div>;
}
```

#### Manual Parsing (for non-React contexts)

```tsx
import { parseSuccessParams, parseFailureParams, validateSuccessAmount } from 'payment-sdk/toss';

// Parse success URL
const params = parseSuccessParams(window.location.href);
console.log(params.paymentKey, params.orderId, params.amount);

// Validate amount
const isValid = validateSuccessAmount(params, expectedAmount);

// Parse failure URL
const failParams = parseFailureParams(window.location.href);
console.log(failParams.code, failParams.message);
```

---

## PayPal

### Basic Integration

#### 1. Setup Provider

```tsx
import { PayPalProvider } from 'payment-sdk/paypal';

function App() {
  return (
    <PayPalProvider
      clientId="your_paypal_client_id"
      currency="USD"
      intent="capture"
    >
      {children}
    </PayPalProvider>
  );
}
```

#### 2. Render Buttons

```tsx
import { usePayPalButtons } from 'payment-sdk/paypal';

function CheckoutPage() {
  const { ButtonsComponent, isLoaded, isPending } = usePayPalButtons({
    // Called when user clicks PayPal button
    createOrder: async () => {
      const response = await fetch('/api/paypal/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: '99.99',
          currency: 'USD',
        }),
      });
      const order = await response.json();
      return order.id; // Return PayPal order ID
    },

    // Called after user approves payment
    onApprove: async (data) => {
      const response = await fetch('/api/paypal/capture-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderID: data.orderID }),
      });
      const result = await response.json();

      if (result.status === 'COMPLETED') {
        // Redirect to success page
        window.location.href = '/payment/success';
      }
    },

    // Called if user cancels
    onCancel: (data) => {
      console.log('Payment cancelled:', data.orderID);
    },

    // Called on error
    onError: (error) => {
      console.error('PayPal error:', error);
    },
  });

  if (isPending) return <div>Loading PayPal...</div>;
  if (!isLoaded) return <div>Failed to load PayPal</div>;

  return (
    <div>
      <h2>Pay with PayPal</h2>
      <ButtonsComponent />
    </div>
  );
}
```

### Button Customization

```tsx
import { usePayPalButtons, createButtonStyle } from 'payment-sdk/paypal';

function CheckoutPage() {
  const { ButtonsComponent } = usePayPalButtons({
    createOrder: async () => { /* ... */ },
    onApprove: async (data) => { /* ... */ },

    // Customize button appearance
    style: createButtonStyle({
      layout: 'horizontal',  // 'vertical' | 'horizontal'
      color: 'blue',         // 'gold' | 'blue' | 'silver' | 'white' | 'black'
      shape: 'pill',         // 'rect' | 'pill' | 'sharp'
      label: 'pay',          // 'paypal' | 'checkout' | 'buynow' | 'pay'
      height: 40,            // 25-55
    }),

    // Show specific funding source only
    fundingSource: 'paypal', // 'paypal' | 'card' | 'credit' | 'venmo' | 'paylater'

    // Disable button conditionally
    disabled: !isFormValid,
  });

  return <ButtonsComponent />;
}
```

### Check SDK Status

```tsx
import { usePayPal } from 'payment-sdk/paypal';

function PaymentStatus() {
  const { isLoaded, isPending } = usePayPal();

  if (isPending) return <span>Loading PayPal SDK...</span>;
  if (!isLoaded) return <span>PayPal unavailable</span>;
  return <span>PayPal ready</span>;
}
```

---

## API Reference

### Toss Widget API

#### `TossWidgetProvider`

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `clientKey` | `string` | Yes | Widget client key (starts with `gck`) |
| `customerKey` | `string` | Yes | Unique customer identifier |
| `initialAmount` | `TossWidgetAmount` | No | Initial payment amount |

#### `useTossWidget()`

Returns:

| Property | Type | Description |
|----------|------|-------------|
| `isReady` | `boolean` | Whether widget is initialized |
| `error` | `Error \| null` | Initialization error |
| `setAmount` | `(amount) => Promise<void>` | Set payment amount |
| `renderPaymentMethods` | `(options) => Promise<void>` | Render payment UI |
| `renderAgreement` | `(options) => Promise<void>` | Render agreement UI |
| `requestPayment` | `(request) => Promise<void>` | Initiate payment |
| `updateAmount` | `(amount) => Promise<void>` | Update amount after render |

### Toss Payment Window API

#### `TossPaymentProvider`

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `clientKey` | `string` | Yes | Client key (starts with `ck`) |
| `customerKey` | `string` | No | Customer identifier |

#### `useTossPayment()`

Returns:

| Property | Type | Description |
|----------|------|-------------|
| `requestPayment` | `(request) => Promise<void>` | Open payment window |
| `isReady` | `boolean` | Whether SDK is loaded |
| `error` | `Error \| null` | Initialization error |

#### `useTossPaymentResult(expectedAmount?)`

Returns:

| Property | Type | Description |
|----------|------|-------------|
| `paymentKey` | `string \| null` | Payment key from success |
| `orderId` | `string \| null` | Order ID |
| `amount` | `string \| null` | Payment amount |
| `isValid` | `boolean` | Amount matches expected |
| `isFailure` | `boolean` | Is failure redirect |
| `failureCode` | `string \| null` | Error code |
| `failureMessage` | `string \| null` | Error message |

### PayPal API

#### `PayPalProvider`

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `clientId` | `string` | Yes | PayPal client ID |
| `currency` | `Currency` | No | Default: `'USD'` |
| `intent` | `'capture' \| 'authorize'` | No | Default: `'capture'` |
| `vault` | `boolean` | No | Enable vaulting |
| `locale` | `string` | No | Button locale |
| `debug` | `boolean` | No | Enable debug mode |

#### `usePayPalButtons(options)`

Options:

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `createOrder` | `() => Promise<string>` | Yes | Return order ID |
| `onApprove` | `(data) => Promise<void>` | Yes | Handle approval |
| `onCancel` | `(data) => void` | No | Handle cancellation |
| `onError` | `(error) => void` | No | Handle errors |
| `style` | `PayPalButtonStyle` | No | Button styling |
| `fundingSource` | `PayPalFundingSource` | No | Specific funding source |
| `disabled` | `boolean` | No | Disable button |

Returns:

| Property | Type | Description |
|----------|------|-------------|
| `ButtonsComponent` | `React.ComponentType` | Configured button component |
| `isLoaded` | `boolean` | SDK loaded successfully |
| `isPending` | `boolean` | SDK loading in progress |

---

## Types

### Toss Payment Methods

```typescript
type TossPaymentMethod =
  | 'CARD'
  | 'VIRTUAL_ACCOUNT'
  | 'TRANSFER'
  | 'MOBILE_PHONE'
  | 'GIFT_CERTIFICATE'
  | 'FOREIGN_EASY_PAY';
```

### Toss Easy Pay Providers

```typescript
type TossEasyPayProvider =
  | 'TOSSPAY'
  | 'NAVERPAY'
  | 'SAMSUNGPAY'
  | 'KAKAOPAY'
  | 'PAYCO'
  | 'LPAY';
```

### PayPal Funding Sources

```typescript
type PayPalFundingSource =
  | 'paypal'
  | 'card'
  | 'credit'
  | 'venmo'
  | 'paylater';
```

### Currency

```typescript
type Currency = 'KRW' | 'USD' | 'EUR' | 'JPY' | 'GBP';
```

---

## Error Handling

All errors extend the base `PaymentSDKError` class:

```typescript
import {
  PaymentSDKError,
  TossInitializationError,
  TossPaymentError,
  TossValidationError,
  PayPalInitializationError,
  PayPalButtonError,
} from 'payment-sdk';

try {
  await requestPayment({ ... });
} catch (error) {
  if (error instanceof TossValidationError) {
    console.error('Validation error:', error.message, error.field);
  } else if (error instanceof TossPaymentError) {
    console.error('Payment error:', error.message, error.originalError);
  } else if (error instanceof PaymentSDKError) {
    console.error('SDK error:', error.code, error.message);
  }
}
```

### Error Codes

```typescript
import { TossErrorCodes } from 'payment-sdk/toss';

// Common Toss error codes
TossErrorCodes.INVALID_REQUEST
TossErrorCodes.UNAUTHORIZED_KEY
TossErrorCodes.NOT_FOUND_PAYMENT
TossErrorCodes.ALREADY_PROCESSED_PAYMENT
TossErrorCodes.BELOW_MIN_AMOUNT
TossErrorCodes.EXCEED_MAX_AMOUNT
```

---

## Backend Integration

### Toss Payments - Confirm Payment

After redirect to `successUrl`, confirm the payment on your backend:

```typescript
// POST /api/toss/confirm
const response = await fetch('https://api.tosspayments.com/v1/payments/confirm', {
  method: 'POST',
  headers: {
    'Authorization': `Basic ${Buffer.from(SECRET_KEY + ':').toString('base64')}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    paymentKey,
    orderId,
    amount: parseInt(amount),
  }),
});
```

### PayPal - Create & Capture Order

```typescript
// POST /api/paypal/create-order
const order = await paypal.orders.create({
  intent: 'CAPTURE',
  purchase_units: [{
    amount: { currency_code: 'USD', value: '99.99' },
  }],
});
return { id: order.id };

// POST /api/paypal/capture-order
const capture = await paypal.orders.capture(orderID);
return { status: capture.status };
```

---

## Constants

```typescript
import {
  // Toss
  TOSS_PAYMENT_METHODS,
  TOSS_EASY_PAY_PROVIDERS,
  TOSS_CARD_COMPANIES,

  // PayPal
  PAYPAL_FUNDING_SOURCES,
  PAYPAL_BUTTON_COLORS,
  PAYPAL_BUTTON_SHAPES,
  PAYPAL_BUTTON_LABELS,
  DEFAULT_BUTTON_STYLE,
} from 'payment-sdk';
```

---

## License

UNLICENSED - Private package
