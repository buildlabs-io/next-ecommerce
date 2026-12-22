import dynamic from "next/dynamic";

import GenericForm from "@/components/shared/generic-form";
import {
  checkoutFormConfig,
  type CheckoutFormData,
  type CheckoutFormProps,
} from "@/lib/core/types/form";
import { postJson } from "@/lib/core/util";
import { stripeConfig } from "@/lib/stripe/config";

// The card step and Stripe.js are downloaded only when Stripe is enabled.
const CheckoutPayment = dynamic(() => import("@/lib/stripe/CheckoutPayment"), {
  ssr: false,
});

export default function CheckoutForm({
  cartId,
  clearCart,
  onSuccess,
}: CheckoutFormProps) {
  const submitOrder = async (data: CheckoutFormData) => {
    const json = await postJson<{ doc: { id: number } }>("orders?depth=0", {
      cart: cartId,
      ...data,
    });

    return String(json.doc.id);
  };

  if (stripeConfig.ENABLED) {
    return (
      <CheckoutPayment
        cartId={cartId}
        clearCart={clearCart}
        onSuccess={onSuccess}
      />
    );
  }

  return (
    <GenericForm
      config={checkoutFormConfig}
      onSubmit={submitOrder}
      onSuccess={async (orderId) => {
        onSuccess(orderId);
        await clearCart?.();
      }}
      disabled={!cartId}
    />
  );
}
