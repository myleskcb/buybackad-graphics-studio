// Demand is per model, never per swatch. Rate relative to inventory, so a
// new supported family enters automatically without calendar switches.
import { PHONE_WEIGHT, PHONE_REST } from "./product-demand.js";

export const generation = (model) => Number(/^iPhone (\d+)/.exec(model)?.[1]) || 0;
export const newest = (models) => Math.max(0, ...Array.from(models, generation));
export function demand(model, latest) {
  const series = generation(model);
  const age = series ? Math.max(0, latest - series) : 0;
  return (PHONE_WEIGHT[model] ?? PHONE_REST) * 0.56 ** age;
}

// Existing media identities prefix numeric model IDs. The e-series and
// already-qualified IDs retain their native catalog slugs.
export const productId = (id) => (/^\d{2}(?:-|$)/.test(id) ? "iphone-" + id : id);
