const pluralRules = new Intl.PluralRules("en-US");
const numberFormat = new Intl.NumberFormat("en-US");

export interface PluralForms {
  one: string;
  other: string;
}

/**
 * Picks the English plural form for a count. A "#" in the chosen form is
 * replaced with the formatted count, so callers write whole phrases such as
 * `{ one: "# case", other: "# cases" }` instead of appending an "s".
 */
export function plural(count: number, forms: PluralForms): string {
  const form = pluralRules.select(count) === "one" ? forms.one : forms.other;
  return form.replace("#", numberFormat.format(count));
}
