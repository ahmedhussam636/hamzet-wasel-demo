// Shared field look: 48px tall, hairline border, teal focus ring
export const inputClass =
  'h-12 w-full rounded-lg border border-[#172B2C]/20 bg-white px-4 text-end text-[15px] text-[#172B2C] placeholder:text-[#595959] transition-colors focus:border-[#174B4E] focus:outline-none focus:ring-3 focus:ring-[#174B4E]/15 aria-invalid:border-[#D93E39]'

export const linkClass =
  'font-medium text-[#174B4E] underline decoration-[#174B4E]/40 underline-offset-4 transition-colors hover:text-[#237272]'

export const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
}

export const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] } },
}
