import { describe, expect, it } from "vitest";
import { calculateOrderTotals, validateOrderInput } from "./orderService.ts";

describe("order service rules", () => {
  it("does not allow an order with an empty cart", () => {
    expect(validateOrderInput({ items: [] })).toBe(false);
  });

  it.each([0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    "does not allow an order with an invalid quantity: %s",
    (quantity) => {
      expect(
        validateOrderInput({
          items: [{ product_id: "product-1", quantity, unit_price: 10 }],
        }),
      ).toBe(false);
    },
  );

  it("rejects invalid prices and orders exceeding the item limit", () => {
    expect(
      validateOrderInput({
        items: [{ product_id: "product-1", quantity: 1, unit_price: Number.NaN }],
      }),
    ).toBe(false);
    expect(
      validateOrderInput({
        items: [{ product_id: "product-1", quantity: 51, unit_price: 10 }],
      }),
    ).toBe(false);
  });

  it("calculates totals for a valid order", () => {
    const order = {
      items: [
        { product_id: "product-1", quantity: 2, unit_price: 25 },
        { product_id: "product-2", quantity: 1, unit_price: 50 },
      ],
      delivery_charge: 10,
      discount_amount: 15,
    };

    expect(validateOrderInput(order)).toBe(true);
    expect(calculateOrderTotals(order)).toEqual({
      subtotal: 100,
      deliveryCharge: 10,
      discount: 15,
      total: 95,
    });
  });
});
