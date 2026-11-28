export default function SectionWrapper({ icon: Icon, title, description, children, className = "" }) {
  return (
    <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden ${className}`}>
      {(title || description) && (
        <div className="px-5 md:px-6 py-4 border-b border-gray-100 bg-gray-50/30 flex items-center gap-3">
          {Icon && (
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Icon size={16} className="text-primary" />
            </div>
          )}
          <div>
            {title && <h3 className="text-base font-bold text-gray-900">{title}</h3>}
            {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
          </div>
        </div>
      )}
      <div className="p-0 md:p-2">
        {children}
      </div>
    </div>
  );
}
