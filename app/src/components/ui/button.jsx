import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva } from "class-variance-authority"
import { Loader } from "@/components/ds"
import { cn } from "@/lib/utils"

// Matches System Design Button.png (Giant, Large, Medium, Small, Tiny + Filled, Outline, Ghost)
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding font-semibold whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-3 focus-visible:ring-[#174B4E]/30 active:translate-y-px disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-[#174B4E] text-white hover:bg-[#237272] active:bg-[#103537] shadow-2xs",
        secondary: "bg-[#8A3F24] text-white hover:bg-[#B6734A]",
        outline: "border-[#174B4E]/35 bg-white text-[#174B4E] hover:bg-[#E3EFEF]/70 hover:border-[#174B4E]",
        ghost: "text-[#174B4E] hover:bg-[#E3EFEF]/60",
        destructive: "bg-[#D93E39] text-white hover:bg-[#D93E39]/90",
        link: "text-[#174B4E] underline-offset-4 hover:underline",
      },
      size: {
        giant: "h-12 gap-2 px-6 text-[18px]",
        lg: "h-11 gap-2 px-5 text-[16px]",
        default: "h-9 gap-1.5 px-3.5 text-[14px]",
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
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {loading && <Loader size="sm" />}
      {children}
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants }
