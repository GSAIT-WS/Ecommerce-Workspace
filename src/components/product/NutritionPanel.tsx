import type { NutrientKey, PackagingDetails } from "@/data/purvitaPackagingDetails";
import { cn } from "@/lib/utils";

const NUTRIENT_ROWS: { key: NutrientKey; label: string; sub?: boolean }[] = [
  { key: "energy", label: "Energy" },
  { key: "protein", label: "Protein" },
  { key: "carbohydrates", label: "Carbohydrates" },
  { key: "totalSugars", label: "Total Sugars", sub: true },
  { key: "addedSugars", label: "Added Sugars", sub: true },
  { key: "totalFat", label: "Total Fat" },
  { key: "saturatedFat", label: "Saturated Fat", sub: true },
  { key: "unsaturatedFat", label: "Unsaturated Fat", sub: true },
  { key: "mufa", label: "MUFA", sub: true },
  { key: "pufa", label: "PUFA", sub: true },
  { key: "transFat", label: "Trans Fat", sub: true },
  { key: "cholesterol", label: "Cholesterol" },
  { key: "sodium", label: "Sodium" },
];

/** FSSAI vegetarian symbol: green dot inside a green square. */
export const VegSymbol = ({ className }: { className?: string }) => (
  <span
    role="img"
    aria-label="Vegetarian"
    className={cn(
      "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] border-2 border-green-700 bg-white",
      className,
    )}
  >
    <span className="h-2.5 w-2.5 rounded-full bg-green-700" />
  </span>
);

/** Nutrition table (per 100 g with %RDA), dietary info and pack details. */
const NutritionPanel = ({ packaging }: { packaging: PackagingDetails }) => {
  const { nutrition } = packaging;
  const rda = nutrition.rda ?? {};
  const hasRda = Object.keys(rda).length > 0;
  const dietaryType = packaging.dietaryType ?? "Vegetarian";

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      {/* Nutrition table */}
      <section
        aria-labelledby="nutrition-heading"
        className="overflow-hidden rounded-2xl border border-border bg-card lg:col-span-3"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border px-4 py-4 sm:px-6">
          <h3 id="nutrition-heading" className="font-display text-lg font-semibold text-foreground">
            Nutritional Information
          </h3>
          <span className="font-body text-xs text-muted-foreground">
            Per {nutrition.servingSize}
          </span>
        </div>

        <table className="w-full table-fixed font-body text-sm">
          <caption className="sr-only">Nutritional information per {nutrition.servingSize}</caption>
          <thead>
            <tr className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th scope="col" className="w-1/2 px-4 py-2.5 font-semibold sm:px-6">Nutrient</th>
              <th scope="col" className="px-2 py-2.5 text-right font-semibold">{nutrition.servingSize}</th>
              {hasRda && (
                <th scope="col" className="px-4 py-2.5 text-right font-semibold sm:px-6">% RDA*</th>
              )}
            </tr>
          </thead>
          <tbody>
            {NUTRIENT_ROWS.map(({ key, label, sub }) => (
              <tr key={key} className="border-t border-border/70">
                <th
                  scope="row"
                  className={cn(
                    "px-4 py-2.5 text-left sm:px-6",
                    sub ? "pl-8 font-normal text-muted-foreground sm:pl-10" : "font-semibold text-foreground",
                  )}
                >
                  {label}
                </th>
                <td className={cn("px-2 py-2.5 text-right tabular-nums", !sub && "font-semibold text-foreground")}>
                  {nutrition[key]}
                </td>
                {hasRda && (
                  <td className="px-4 py-2.5 text-right tabular-nums text-muted-foreground sm:px-6">
                    {rda[key] ?? "–"}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>

        {hasRda && nutrition.rdaNote && (
          <p className="border-t border-border px-4 py-3 font-body text-xs text-muted-foreground sm:px-6">
            *{nutrition.rdaNote}
          </p>
        )}
      </section>

      <div className="grid gap-6 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-1 lg:content-start">
        {/* Dietary info */}
        <section aria-labelledby="dietary-heading" className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h3 id="dietary-heading" className="mb-4 font-display text-lg font-semibold text-foreground">
            Dietary Info
          </h3>
          <div className="flex items-center gap-2.5">
            <VegSymbol />
            <span className="font-body text-sm font-semibold text-foreground">{dietaryType}</span>
          </div>
          <div className="mt-4 rounded-xl border border-amber-300/70 bg-amber-50 px-4 py-3 dark:border-amber-800 dark:bg-amber-950/40">
            <p className="font-body text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
              Allergen information
            </p>
            <p className="mt-1 font-body text-sm font-semibold text-amber-900 dark:text-amber-100">
              {packaging.allergen}
            </p>
          </div>
          <p className="mt-4 font-body text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">Storage:</span> {packaging.storage}
          </p>
        </section>

        {/* Pack details */}
        <section aria-labelledby="pack-heading" className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h3 id="pack-heading" className="mb-4 font-display text-lg font-semibold text-foreground">
            Package Details
          </h3>
          <dl className="space-y-3 font-body text-sm">
            {[
              { term: "Net Weight", value: packaging.netWeight },
              { term: "MRP", value: packaging.mrp },
              { term: "Best Before", value: packaging.bestBefore },
            ].map(({ term, value }) => (
              <div key={term} className="flex justify-between gap-4 border-b border-border/70 pb-2 last:border-0 last:pb-0">
                <dt className="text-muted-foreground">{term}</dt>
                <dd className="text-right font-semibold text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
};

export default NutritionPanel;
