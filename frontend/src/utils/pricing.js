// frontend/src/utils/pricing.js

/**
 * Compute regular, discounted, and active prices for a product or cart item.
 */
export function getProductPricing(product) {
  const regularPrice = Number(product?.original_price ?? product?.price ?? 0);
  const rawDiscount = product?.discounted_price;
  const parsedDiscount =
    rawDiscount !== null && rawDiscount !== undefined && rawDiscount !== ''
      ? Number(rawDiscount)
      : null;

  const hasDiscount =
    parsedDiscount !== null &&
    !isNaN(parsedDiscount) &&
    parsedDiscount >= 0 &&
    parsedDiscount < regularPrice;

  return {
    regularPrice,
    discountedPrice: hasDiscount ? parsedDiscount : null,
    hasDiscount,
    activePrice: hasDiscount ? parsedDiscount : regularPrice
  };
}
