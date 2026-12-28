/**
 * Hardware & Storage feature detection + lazy-loaded WebLLM model catalog.
 */

const PREFERRED_TIERS = [
  {
    tier: 'Eco',
    id: 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC',
    approxSizeMB: 450,
    minRamGB: 2,
    description: 'Ultra-lightweight for phones & low-RAM devices.',
  },
  {
    tier: 'Light',
    id: 'Llama-3.2-1B-Instruct-q4f16_1-MLC',
    approxSizeMB: 880,
    minRamGB: 4,
    description: 'Fast everyday study tutor for most laptops.',
  },
  {
    tier: 'Balanced',
    id: 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC',
    approxSizeMB: 1150,
    minRamGB: 6,
    description: 'Great balance of speed and reasoning.',
  },
  {
    tier: 'Quality',
    id: 'Llama-3.2-3B-Instruct-q4f16_1-MLC',
    approxSizeMB: 2200,
    minRamGB: 8,
    description: 'Best offline quality for desktop PCs.',
  },
];

export async function detectHardware() {
  let hasWebGPU = false;
  let gpuAdapterName = null;

  try {
    if (typeof navigator !== 'undefined' && navigator.gpu) {
      const adapter = await navigator.gpu.requestAdapter();
      if (adapter) {
        hasWebGPU = true;
        gpuAdapterName = adapter.name || 'WebGPU Adapter';
      }
    }
  } catch {
    hasWebGPU = false;
  }

  const deviceMemoryGB =
    typeof navigator !== 'undefined' && navigator.deviceMemory
      ? navigator.deviceMemory
      : null;

  let storageAvailableMB = null;
  let storageQuotaMB = null;

  try {
    if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
      const est = await navigator.storage.estimate();
      if (typeof est.quota === 'number' && typeof est.usage === 'number') {
        storageQuotaMB = Math.round(est.quota / (1024 * 1024));
        storageAvailableMB = Math.max(
          0,
          Math.round((est.quota - est.usage) / (1024 * 1024))
        );
      }
    }
  } catch {
    // Ignore storage estimate errors
  }

  // Recommend tier based on RAM & storage
  const ram = deviceMemoryGB || 4;
  let recommendedId = PREFERRED_TIERS[0].id;
  if (ram >= 8 && (storageAvailableMB === null || storageAvailableMB > 3000)) {
    recommendedId = PREFERRED_TIERS[3].id;
  } else if (ram >= 6 && (storageAvailableMB === null || storageAvailableMB > 1800)) {
    recommendedId = PREFERRED_TIERS[2].id;
  } else if (ram >= 4 && (storageAvailableMB === null || storageAvailableMB > 1200)) {
    recommendedId = PREFERRED_TIERS[1].id;
  }

  return {
    hasWebGPU,
    gpuAdapterName,
    deviceMemoryGB,
    storageAvailableMB,
    storageQuotaMB,
    recommendedId,
  };
}

export async function requestPersistentStorage() {
  try {
    if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
      return await navigator.storage.persist();
    }
  } catch {
    // Ignore
  }
  return false;
}

export async function loadAvailableModels() {
  const { prebuiltAppConfig } = await import('@mlc-ai/web-llm');
  const modelList = prebuiltAppConfig?.model_list || [];
  const byId = new Map(modelList.map((m) => [m.model_id, m]));

  const matched = PREFERRED_TIERS.filter((t) => byId.has(t.id)).map((t) => {
    const entry = byId.get(t.id);
    const vramMB = entry?.vram_required_MB || t.approxSizeMB;
    return {
      ...t,
      vramMB,
      modelEntry: entry,
    };
  });

  if (matched.length > 0) return matched;

  // Fallback: return first 4 models from prebuiltAppConfig if exact IDs differ
  return modelList.slice(0, 4).map((m, idx) => ({
    tier: ['Eco', 'Light', 'Balanced', 'Quality'][idx] || 'Model',
    id: m.model_id,
    approxSizeMB: m.vram_required_MB || 1000,
    vramMB: m.vram_required_MB || 1000,
    description: 'Prebuilt WebLLM model',
    modelEntry: m,
  }));
}

export async function clearWebLLMCache() {
  try {
    if (typeof caches !== 'undefined') {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k.toLowerCase().includes('webllm') || k.toLowerCase().includes('mlc'))
          .map((k) => caches.delete(k))
      );
    }
  } catch {
    // Ignore cache clear errors
  }
}
