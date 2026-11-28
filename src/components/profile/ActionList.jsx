export default function ActionList({ actions }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 p-4 md:p-6">
      {actions.map((action, i) => (
        <button
          key={i}
          onClick={action.onClick}
          className="bg-white rounded-2xl p-4 flex flex-col items-center justify-center gap-2 text-center border border-gray-100 shadow-sm hover:shadow-md hover:border-primary/30 transition-all group"
        >
          <div className="w-12 h-12 rounded-full flex items-center justify-center text-xl transition-transform group-hover:scale-110" style={{ background: action.iconBg }}>
            {typeof action.icon === 'string' ? (
              <span>{action.icon}</span>
            ) : (
              <action.icon size={24} className={action.iconColor} />
            )}
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900 group-hover:text-primary transition-colors">{action.label}</p>
            {action.sub && <p className="text-[10px] text-gray-500 mt-0.5">{action.sub}</p>}
          </div>
        </button>
      ))}
    </div>
  );
}
