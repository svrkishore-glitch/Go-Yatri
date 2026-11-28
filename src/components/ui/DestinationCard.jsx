export default function DestinationCard({ name, state, image }) {
  return (
    <div className="group cursor-pointer flex-shrink-0 w-44 md:w-56">
      <div className="relative aspect-[4/5] rounded-2xl overflow-hidden shadow-md shadow-gray-200/50">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        {/* Text */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <h3 className="text-white font-bold text-base leading-tight">
            {name}
          </h3>
          <p className="text-white/70 text-xs mt-0.5">{state}</p>
        </div>
      </div>
    </div>
  );
}
