const LoadingSkeleton = ({
  variant = 'text',
  count = 1,
  className = '',
  width,
  height,
}) => {
  const baseStyles = 'animate-pulse bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 bg-[length:200%_100%]';
  
  const variants = {
    text: 'h-4 rounded',
    title: 'h-8 rounded-lg',
    circle: 'rounded-full',
    rectangle: 'rounded-lg',
    card: 'h-48 rounded-2xl',
    avatar: 'w-12 h-12 rounded-full',
  };
  
  const skeletonElement = (index) => (
    <div
      key={index}
      className={`
        ${baseStyles}
        ${variants[variant]}
        ${className}
      `}
      style={{
        width: width || (variant === 'text' ? '100%' : variant === 'avatar' ? '3rem' : '100%'),
        height: height || undefined,
      }}
    />
  );
  
  if (count === 1) {
    return skeletonElement(0);
  }
  
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, index) => skeletonElement(index))}
    </div>
  );
};

export const CardSkeleton = () => (
  <div className="bg-white rounded-2xl p-6 shadow-lg space-y-4">
    <LoadingSkeleton variant="title" width="60%" />
    <LoadingSkeleton variant="text" count={3} />
    <div className="flex gap-4 pt-4">
      <LoadingSkeleton variant="circle" width="40px" height="40px" />
      <div className="flex-1 space-y-2">
        <LoadingSkeleton variant="text" width="80%" />
        <LoadingSkeleton variant="text" width="60%" />
      </div>
    </div>
  </div>
);

export const DashboardSkeleton = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <LoadingSkeleton key={i} variant="card" />
      ))}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <CardSkeleton />
      <CardSkeleton />
    </div>
  </div>
);

export default LoadingSkeleton;
