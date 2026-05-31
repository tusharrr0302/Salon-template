'use client'

import { type ButtonHTMLAttributes, forwardRef } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  loading?: boolean
  icon?: React.ReactNode
}

const base =
  'inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0B0B0B] disabled:opacity-50 disabled:cursor-not-allowed select-none tracking-wide'

const sizes: Record<string, string> = {
  sm: 'px-4 py-2 text-xs',
  md: 'px-6 py-3 text-sm',
  lg: 'px-8 py-4 text-base',
  xl: 'px-10 py-5 text-lg',
}

const variants: Record<string, string> = {
  primary:
    'bg-[#D4AF37] text-black shadow-gold hover:bg-[#EBD175] hover:shadow-gold-lg hover:-translate-y-0.5 focus:ring-[#D4AF37] active:scale-[0.98]',
  secondary:
    'bg-transparent text-[#D4AF37] border-2 border-[#D4AF37] hover:bg-[#D4AF37]/10 focus:ring-[#D4AF37] active:scale-[0.98]',
  outline:
    'border border-white/20 text-white hover:border-[#D4AF37] hover:text-[#D4AF37] focus:ring-[#D4AF37] active:scale-[0.98]',
  ghost:
    'text-gray-400 hover:text-white hover:bg-white/5 focus:ring-white/20 active:scale-[0.98]',
  danger:
    'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 focus:ring-red-500 active:scale-[0.98]',
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      loading = false,
      icon,
      className = '',
      ...props
    },
    ref
  ) => (
    <button
      ref={ref}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        icon && <span className="shrink-0">{icon}</span>
      )}
      {children}
    </button>
  )
)
Button.displayName = 'Button'

export default Button
