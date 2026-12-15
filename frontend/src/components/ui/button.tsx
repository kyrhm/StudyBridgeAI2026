import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
const variants = cva(
  "inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition",
  { variants: { variant: { default: "primary", outline: "outlineBtn" } } },
);
export function Button({
  asChild,
  variant = "default",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  asChild?: boolean;
  variant?: "outline" | "default";
}) {
  const Tag = asChild ? Slot : "button";
  return <Tag className={variants({ variant })} {...props} />;
}
