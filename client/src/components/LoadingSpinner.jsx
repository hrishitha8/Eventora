const LoadingSpinner = ({ fullScreen = false, size = 'md', label = '' }) => {
  const sizes = {
    sm: 'h-5 w-5 border-2',
    md: 'h-8 w-8 border-2',
    lg: 'h-12 w-12 border-[3px]',
  };

  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3">
      <div
        className={`${sizes[size] || sizes.md} animate-spin rounded-full border-white/15 border-t-emerald-400 border-r-electric-400`}
        role="status"
        aria-label={label || 'Loading'}
      />
      {label && <p className="text-sm font-medium text-slate-400">{label}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-[65vh] w-full items-center justify-center px-4">
        {spinner}
      </div>
    );
  }
  return spinner;
};

export default LoadingSpinner;
