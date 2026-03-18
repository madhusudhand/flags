# Flags SDK - Supaship Adapter

The Supaship adapter for the [Flags SDK](https://flags-sdk.dev/) supports server-side feature evaluation powered by [Supaship](https://supaship.com/).

## Setup

Install the adapter:

```bash
pnpm i @flags-sdk/supaship
```

## Provider Instance

Import the default adapter instance `supashipAdapter` from `@flags-sdk/supaship`:

```ts
import { supashipAdapter } from "@flags-sdk/supaship";
```

The default adapter is configured from:

```sh
export SUPASHIP_SDK_KEY="your-supaship-sdk-key"
export SUPASHIP_ENVIRONMENT="production"
```

## Example

```ts
import { dedupe, flag } from "flags/next";
import { supashipAdapter, type FeatureContext } from "@flags-sdk/supaship";

const identify = dedupe(async (): Promise<FeatureContext> => {
  return {
    userId: "user-123",
    plan: "pro",
  };
});

export const newHeader = flag<boolean, FeatureContext>({
  key: "new-header",
  defaultValue: false,
  identify,
  adapter: supashipAdapter.feature(),
});
```

## Custom Adapter

Use `createSupashipAdapter` when you need custom client configuration:

```ts
import { createSupashipAdapter } from "@flags-sdk/supaship";

const customSupashipAdapter = createSupashipAdapter({
  sdkKey: process.env.SUPASHIP_SDK_KEY!,
  environment: "staging",
  features: {
    "new-header": false,
    "theme-config": { style: "classic" },
  },
  context: { app: "dashboard" },
  networkConfig: {
    requestTimeoutMs: 5000,
  },
});
```

## Flags Explorer

Use `getProviderData` in your discovery endpoint to expose Supaship flag metadata to Flags Explorer.

```ts
import { getProviderData, createFlagsDiscoveryEndpoint } from "flags/next";
import { mergeProviderData } from "flags";
import { getProviderData as getSupashipProviderData } from "@flags-sdk/supaship";
import * as flags from "../../../../flags";

export const GET = createFlagsDiscoveryEndpoint(async () => {
  return mergeProviderData([
    getProviderData(flags),
    getSupashipProviderData({
      features: {
        "new-header": false,
        "theme-config": { style: "classic" },
      },
      origin: (key) => `https://supaship.com/dashboard/features/${key}`,
    }),
  ]);
});
```

## Notes

- This adapter uses Supaship's JavaScript SDK (`@supashiphq/javascript-sdk`) under the hood.
- Supaship supports feature values of type `boolean`, `null`, `object`, and `array`.
- If Supaship returns `null` or does not return a value, the flag `defaultValue` is used.
