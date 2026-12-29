export function Card({ children, className = '', hover = false, ...props }) {
  return (
    <div
      className={`rounded-2xl border border-[#22303c] bg-[#141e27] ${
        hover ? 'transition duration-200 hover:border-[#16A34A]/50 hover:bg-[#17232e]' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
