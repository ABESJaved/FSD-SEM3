export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  const variants = {
    primary:
      'bg-[#16A34A] text-white hover:bg-[#15803D] border border-[#16A34A] shadow-sm shadow-[#16A34A]/20',
    secondary:
      'bg-[#18232d] text-slate-100 hover:bg-[#22303c] border border-[#2b3b4a]',
    ghost:
      'bg-transparent text-slate-300 hover:bg-[#18232d] hover:text-white border border-transparent',
    danger:
      'bg-rose-600/90 text-white hover:bg-rose-500 border border-rose-500/60',
    outline:
      'bg-transparent text-[#22C55E] hover:bg-[#16A34A]/10 border border-[#16A34A]/50',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg',
    md: 'px-4 py-2 text-sm rounded-lg',
    lg: 'px-5 py-2.5 text-sm rounded-xl font-semibold',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 font-medium transition duration-150 focus:outline-none focus:ring-2 focus:ring-[#16A34A]/40 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
