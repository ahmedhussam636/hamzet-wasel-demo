import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva } from "class-variance-authority"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

// Matches System Design Button.png (Giant, Large, Medium, Small, Tiny + Filled, Outline, Ghost)
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding font-semibold whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-3 focus-visible:ring-brand/30 active:translate-y-px disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-brand-solid text-white hover:bg-brand-2-solid active:bg-brand-deep shadow-2xs",
        secondary: "bg-clay-solid text-white hover:bg-clay-deep",
        outline: "border-brand/35 bg-surface text-brand hover:bg-mint/70 hover:border-brand",
        ghost: "text-brand hover:bg-mint/60",
        destructive: "bg-danger-solid text-white hover:bg-danger/90",
        link: "text-brand underline-offset-4 hover:underline",
      },
      size: {
        giant: "h-12 gap-2 px-6 text-[18px]",
        lg: "h-11 gap-2 px-5 text-[16px]",
        default: "h-10 gap-1.5 px-4 text-[14px]",
        sm: "h-8 gap-1.5 px-3 text-[13px]",
        xs: "h-7 gap-1 px-2 text-[12px]",
        icon: "size-9",
        "icon-sm": "size-8",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  loading = false,
  disabled,
  children,
  ...props
}) {
  return (
    <ButtonPrimitive
      data-slot="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-loading={loading ? "" : undefined}
      className={cn(buttonVariants({ variant, size, className }), loading && "cursor-progress")}
      {...props}
    >
      {/* coss Button loading state: a Spinner before the label; the label can say what is happening */}
      {loading && <Spinner aria-hidden="true" className="size-4" />}
      {children}
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants }
