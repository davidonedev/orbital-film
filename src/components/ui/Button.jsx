const variants = {
  primary: 'bg-brand-500 text-ink hover:bg-brand-hover active:bg-brand-pressed',
  dark: 'bg-ink text-white hover:bg-ink-2 active:bg-black',
  outline: 'border-2 border-ink text-ink hover:bg-ink hover:text-white',
  'outline-light': 'border-2 border-white/80 text-white hover:bg-white hover:text-ink',
}
const sizes = { md: 'h-12 px-6 text-[1.05rem]', sm: 'h-10 px-4 text-base' }

/** Botão do design system. Retangular, cantos de 6px, sem sombra. Vira <a> com href. */
export default function Button({ variant = 'primary', size = 'md', className = '', children, ...props }) {
  const Tag = props.href ? 'a' : 'button'
  const external = props.href?.startsWith('http')
  return (
    <Tag
      {...(external ? { target: '_blank', rel: 'noopener' } : {})}
      {...props}
      className={`inline-flex select-none items-center gap-2.5 whitespace-nowrap rounded-md font-semibold
        transition-[background-color,color,transform] duration-150 active:translate-y-px
        ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </Tag>
  )
}
