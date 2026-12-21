export function calculateDiscount(subtotal, coupon) {
  if (!Number.isSafeInteger(subtotal) || subtotal < 0) {
    throw new Error("Invalid subtotal");
  }
  if (!coupon) return 0;
  if (subtotal < Number(coupon.min_order_toman)) return 0;

  const value = Number(coupon.discount_value);
  let discount = coupon.discount_type === "percent"
    ? Math.floor(subtotal * Math.min(value, 100) / 100)
    : Math.min(value, subtotal);

  if (coupon.max_discount_toman !== null) {
    discount = Math.min(discount, Number(coupon.max_discount_toman));
  }
  return Math.max(0, Math.min(subtotal, Math.floor(discount)));
}
