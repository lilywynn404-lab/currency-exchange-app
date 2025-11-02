# Currency Converter App

This is a feature-packed currency converter built on the modern stack of Expo and React Native, powered by the reliable Frankfurter API. We focused on making a tool that's fast, beautiful, and completely reliable for checking global rates.

## What Can It Do?

### 1. The Core Converter

- **Real-Time Rates**: Get the freshest numbers from the Frankfurter API right when you need them.
- **Simple UI**: Just tap in your amount, choose your currencies (From/To), and watch the result instantly appear.
- **Need to flip it?**: The single-tap swap button is right there.
- **Never Guess**: We show you the exact converted amount, the live exchange rate, and the exact time it was last updated.

### 2. Rate History & Trends

- **See the Story**: Dive into 7-day or 30-day trends to understand how a rate has moved.
- **Visual Charts**: We don't just give you numbers—we give you a clean, visual chart of the changes.
- **Key Stats**: Quick view of the highest and lowest rates, plus the percentage change over the period.
- **Smart Handling**: Don't worry about missing weekend or holiday data; the app handles those gaps gracefully.

### 3. Quick-Access Favorites

- **Star It, Save It**: Quickly 'star' any currency pair you use often.
- **Always There**: These favorite pairs are saved locally using AsyncStorage and are always ready for quick access.
- **Convert in a Tap**: You can start a new conversion directly from your favorites list.

## Under the Hood: The Tech Stack

We chose best-in-class tools for performance and maintainability:

- **Framework**: Expo (~50.0.17) and React Native.
- **Navigation**: Expo Router—it's file-based, making routing clean and intuitive.
- **State Management Strategy**: We use a smart dual approach:
  - React Query for all the server-side data (rates, history) to handle caching, background updates, and loading.
  - Zustand for lightweight local state (like your favorites) because it's simple and fast.
- **Styling**: NativeWind (Tailwind CSS for React Native) for a utility-first, consistent design system.
- **Language**: Everything is built with TypeScript for safety and fewer runtime bugs.

## Get Started

Ready to run it?

### Clone the repository

```bash
git clone https://github.com/lilywynn404-lab/currency-exchange-app.git
cd currency-exchange-app
```

### Install all dependencies

```bash
npm install
```

### Start the development server

```bash
npm start
```

Or, run directly on your target platform:

```bash
npm run ios # iOS simulator
npm run android # Android emulator
npm run web # Web browser
```

## Running Tests

To make sure everything's solid, run the test suite using Jest:

```bash
npm test
```

## A Note on the API

We rely on the Frankfurter API for all exchange data. It's a fantastic, free service that doesn't require an API key and provides historical data.

- **Reliability**: Rates update daily.
- **Error Handling**: Our app has enhanced error handling. If the API is slow, or your network drops, we show a friendly message and let you retry with pull-to-refresh.
- **Note**: Since it's a free service, occasional downtime may occur, but the app displays clear error messages and allows retries.

## Design & Architecture Choices

### The Look and Feel (UI/UX)

- **Inspiration**: We took cues from professional apps like Xe Currency Converter and Binance to achieve a clean, professional banking feel.
- **Color Scheme**: It's built around a deep, modern dark navy blue gradient that is easy on the eyes, matching the SDB Bank branding.
- **Better UX Pickers**: We use the @react-native-picker/picker library to give users the native, platform-specific currency selection experience they expect.

### Technical Deep Dive

- **Why React Query?**: It's the king of server state, excellent for caching, background refetching, and error handling for API calls.
- **Why Zustand?**: Minimal boilerplate, great TypeScript support, and easy to test.
- **Navigation**: Expo Router ensures file-based routing that is type-safe and declarative.

## AI Assisted

We used AI (specifically Cursor AI) to speed things up.

- **Speed Boosts**: AI handled initial scaffolding, wrote boilerplate code for components, and generated test setups and TypeScript type definitions.

## Known Limitations & Future Improvements

**Limitations**

- If the upstream FX provider is slow/unreachable, first load can be delayed (UI shows retryable message).
- Chart hover/tooltip interactions are limited on mobile web.

**Future work**

- Add backup provider or edge proxy (cache 30–60s) for better resilience.
- Currency search in picker; keyboard navigation.
- Dark mode + PWA support.
- E2E tests for conversion flow and favorites
