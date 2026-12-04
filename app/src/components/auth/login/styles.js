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
