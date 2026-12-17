import { describe, expect, it } from "vitest";
import { calculateCartTotals, validateCartItems } from "./cartService.ts";

describe("cart service rules", () => {
  it("calculates zero totals for an empty cart", () => {
    expect(validateCartItems([])).toBe(true);
    expect(calculateCartTotals([])).toEqual({ subtotal: 0, itemCount: 0 });
  });

  it.each([0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects an invalid cart quantity: %s",
    (quantity) => {
      expect(validateCartItems([{ product_id: "product-1", quantity, unit_price: 10 }])).toBe(
        false,
      );
    },
  );

  it("rejects negative and non-finite item prices", () => {
    for (const unit_price of [-1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(validateCartItems([{ product_id: "product-1", quantity: 1, unit_price }])).toBe(
        false,
      );
    }
  });

  it("rejects carts exceeding the item quantity limit", () => {
    expect(validateCartItems([{ product_id: "product-1", quantity: 101, unit_price: 10 }])).toBe(
      false,
    );
  });
});
