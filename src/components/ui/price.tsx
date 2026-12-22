import { formatPrice } from "@/lib/core/util";
import type { ComponentProps } from "react";

/** A price, or a range from the lowest to the highest. Shared by server and client components. */
export default function Price({
  amount,
  highestAmount,
  lowestAmount,
  className,
  as = "p",
  ...rest
}: {
  amount?: number;
  highestAmount?: number;
  lowestAmount?: number;
  className?: string;
  as?: "span" | "p";
} & ComponentProps<"p">) {
  const Element = as;

  if (typeof amount === "number")
    return (
      <Element className={className} {...rest}>
        {formatPrice(amount)}
      </Element>
    );

  if (
    typeof highestAmount === "number" &&
    typeof lowestAmount === "number" &&
    highestAmount !== lowestAmount
  )
    // Lowest first in both languages: the text direction puts it on the reading side.
    // Each price is isolated, so the dash between them never pulls the digits out of order.
    return (
      <Element className={className} {...rest}>
        <bdi>{formatPrice(lowestAmount)}</bdi>
        {" – "}
        <bdi>{formatPrice(highestAmount)}</bdi>
      </Element>
    );

  if (typeof lowestAmount === "number")
    return (
      <Element className={className} {...rest}>
        {formatPrice(lowestAmount)}
      </Element>
    );

  return null;
}
