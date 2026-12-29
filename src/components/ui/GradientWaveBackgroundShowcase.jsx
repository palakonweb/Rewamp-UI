import GradientWaveBackground from './backgrounds/GradientWaveBackground';

export default function GradientWaveBackgroundShowcase() {

  return (
    <div className="w-full h-full flex flex-col">
      {/* PREVIEW SECTION */}
      <div className="relative w-full flex-1 min-h-0 rounded-[24px] overflow-hidden border border-black/5 dark:border-white/10 bg-[#070818] shadow-2xl">
        <div className="absolute inset-0 z-0">
          <GradientWaveBackground
            deepColor="#0a0812"
            midColor="#171421"
            lineColor="#e6def2"
            edgeColor="#7a6b9e"
            speed={0.40}
            scale={1.0}
            refract={0.045}
            ripple={0.015}
            bloomStrength={0.9}
            threshold={0.65}
            exposure={1.2}
          />
        </div>
      </div>
    </div>
  );
}
