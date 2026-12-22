import { trackPixelEvent } from "@/lib/core/util";
import {
  buttonClassName,
  type ButtonSize,
  type ButtonVariant,
} from "@/lib/styles/button-styles";
import type { ButtonHTMLAttributes, MouseEvent } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  selected?: boolean;
  /** Reported to the analytics pixels on click. */
  eventName?: string;
};

export default function Button({
  className,
  variant = "default",
  size = "default",
  selected = false,
  type = "button",
  eventName,
  onClick,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      onClick={
        eventName
          ? (event: MouseEvent<HTMLButtonElement>) => {
              trackPixelEvent(eventName);
              onClick?.(event);
            }
          : onClick
      }
      className={buttonClassName({ variant, size, selected, className })}
      {...props}
    />
  );
}
