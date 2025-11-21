const Card = ({
  children,
  className = '',
  variant = 'default',
  hover = false,
  padding = 'md',
  onClick,
}) => {
  const baseStyles = 'rounded-2xl transition-all duration-300';
  
  const variants = {
    default: 'bg-white shadow-lg hover:shadow-xl',
    glass: 'bg-white/70 backdrop-blur-lg border border-white/30 shadow-xl',
    gradient: 'bg-gradient-to-br from-white to-gray-50 shadow-lg hover:shadow-xl',
    bordered: 'bg-white border-2 border-gray-200 hover:border-indigo-300',
  };
  
  const paddings = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
    xl: 'p-10',
  };
  
  const hoverEffect = hover ? 'cursor-pointer transform hover:scale-[1.02] hover:-translate-y-1' : '';
  
  return (
    <div
      onClick={onClick}
      className={`
        ${baseStyles}
        ${variants[variant]}
        ${paddings[padding]}
        ${hoverEffect}
        ${className}
      `}
    >
      {children}
    </div>
  );
};

export default Card;
