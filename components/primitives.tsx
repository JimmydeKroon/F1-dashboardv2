import { tv } from "tailwind-variants";

/**
 * Shared typography helpers, used by the static pages.
 */
export const title = tv({
  base: "inline font-semibold tracking-tight text-foreground",
  variants: {
    size: {
      sm: "text-3xl lg:text-4xl",
      md: "text-[2.3rem] leading-9 lg:text-5xl",
      lg: "text-4xl lg:text-6xl",
    },
    fullWidth: {
      true: "block w-full",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export const subtitle = tv({
  base: "my-2 block max-w-lg text-xl font-semibold tracking-tight text-muted-foreground lg:text-2xl",
  variants: {
    fullWidth: {
      true: "w-full max-w-full",
    },
  },
});
