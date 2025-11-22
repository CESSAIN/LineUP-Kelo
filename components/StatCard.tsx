import React from 'react';

interface StatCardProps {
  title: string;
  subtitle?: string;
  value?: string | number | React.ReactNode;
  accentColor?: string; // e.g. "border-pink-500"
  fullWidth?: boolean;
  children?: React.ReactNode;
  className?: string;
}

const StatCard: React.FC<StatCardProps> = ({ 
  title, 
  subtitle, 
  value, 
  accentColor = "border-indigo-500", 
  fullWidth = false,
  children,
  className = ""
}) => {
  // Map bg accent colors to border colors for the new style if needed, 
  // but prop is named accentColor, assuming passed class is valid. 
  // We'll use border-l-4 for the industrial look.
  
  const borderColor = accentColor.replace('bg-', 'border-');

  return (
    <div className={`relative bg-zinc-900 border-t border-b border-r border-zinc-800 ${borderColor} border-l-4 shadow-2xl ${fullWidth ? 'col-span-2' : 'col-span-1'} ${className}`}>
      {/* Industrial Screws */}
      <div className="absolute top-1 right-1 w-1 h-1 bg-zinc-700 rounded-full opacity-50"></div>
      <div className="absolute bottom-1 right-1 w-1 h-1 bg-zinc-700 rounded-full opacity-50"></div>

      <div className="p-4 h-full flex flex-col justify-between">
        <div>
          <h3 className="text-zinc-500 text-[10px] font-rock font-bold tracking-widest uppercase mb-1">{title}</h3>
          {subtitle && <p className="text-zinc-600 text-[10px] font-tech tracking-tighter">{subtitle}</p>}
        </div>
        
        <div className="mt-2">
            {value && <div className="text-2xl font-rock font-bold text-zinc-100 tracking-wide">{value}</div>}
            {children}
        </div>
      </div>
    </div>
  );
};

export default StatCard;