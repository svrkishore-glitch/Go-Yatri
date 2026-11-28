export default function HeroSection() {
  return (
    <section className="relative w-full h-[420px] md:h-[480px] overflow-hidden">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/images/hero-bg.png')" }}
      />

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-secondary/70 via-secondary/50 to-secondary/80" />

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 h-full flex flex-col justify-center items-center text-center">
        <span className="inline-block px-4 py-1.5 mb-4 text-xs md:text-sm font-semibold tracking-widest uppercase text-primary-light bg-white/10 backdrop-blur-sm rounded-full border border-white/20">
          Explore. Travel. Celebrate.
        </span>
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-4 max-w-3xl">
          Yatra Aasaan,{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary-light">
            Booking Pakka!
          </span>
        </h1>
        <p className="text-sm md:text-lg text-white/80 max-w-xl leading-relaxed">
          India&apos;s trusted travel partner, now wherever you go.
        </p>
      </div>

      {/* Bottom Fade */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-surface to-transparent" />
    </section>
  );
}
