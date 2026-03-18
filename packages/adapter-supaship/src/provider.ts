import type { FeatureValue, FeaturesWithFallbacks } from '@supashiphq/javascript-sdk';
import type { ProviderData } from 'flags';

type GetProviderDataOptions = {
  /**
   * Feature keys and fallback values used by the Supaship SDK.
   * These are used to build flag definitions for Flags Explorer.
   */
  features?: FeaturesWithFallbacks;
  /**
   * Optional origin URL (or function) for linking each flag to your provider UI.
   */
  origin?: string | ((key: string) => string | undefined);
};

function getOptionsForValue(value: FeatureValue): ProviderData['definitions'][string]['options'] {
  if (typeof value === 'boolean') {
    return [
      { label: 'Off', value: false },
      { label: 'On', value: true },
    ];
  }

  if (value === null) {
    return [{ label: 'Null', value: null }];
  }

  return [{ label: 'Value', value }];
}

export async function getProviderData(
  options: GetProviderDataOptions = {},
): Promise<ProviderData> {
  const features = options.features ?? {};
  const featureKeys = Object.keys(features);

  if (featureKeys.length === 0) {
    return {
      definitions: {},
      hints: [
        {
          key: 'supaship/missing-features',
          text: 'No Supaship features provided. Pass `features` to getProviderData to enable Flags Explorer metadata.',
        },
      ],
    };
  }

  const definitions: ProviderData['definitions'] = {};

  for (const key of featureKeys) {
    const fallbackValue = features[key] as FeatureValue;
    definitions[key] = {
      options: getOptionsForValue(fallbackValue),
      defaultValue: fallbackValue,
      origin:
        typeof options.origin === 'function'
          ? options.origin(key)
          : options.origin,
    };
  }

  return {
    definitions,
    hints: [],
  };
}
