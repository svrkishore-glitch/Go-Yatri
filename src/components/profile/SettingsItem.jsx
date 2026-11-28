import { ChevronRight } from "lucide-react";

export default function SettingsItem({ 
  icon: Icon, 
  iconColor = "text-gray-500", 
  iconBg = "bg-gray-50",
  title, 
  subtitle, 
  value, 
  actionText, 
  onClick, 
  isLast = false,
  children 
}) {
  return (
    <div 
      onClick={onClick}
      className={`flex items-center gap-4 w-full px-5 py-4 ${onClick ? 'cursor-pointer hover:bg-gray-50/80 transition-colors' : ''} ${!isLast ? 'border-b border-gray-100' : ''}`}
    >
      {Icon && (
        <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center shrink-0`}>
          <Icon size={20} className={iconColor} />
        </div>
      )}
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-gray-800">{title}</h4>
          {value && <span className="text-sm font-medium text-gray-900">{value}</span>}
        </div>
        {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3 shrink-0 ml-2">
        {children}
        {actionText && (
          <span className="text-xs font-bold text-primary hover:text-primary-dark transition-colors">
            {actionText}
          </span>
        )}
        {onClick && !children && !actionText && (
          <ChevronRight size={18} className="text-gray-400" />
        )}
      </div>
    </div>
  );
}
