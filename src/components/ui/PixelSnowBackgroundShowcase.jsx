import PixelSnow from './backgrounds/PixelSnow';

export default function PixelSnowBackgroundShowcase() {
  return (
    <div className="relative w-full h-full rounded-[24px] overflow-hidden bg-[#070B16] shadow-2xl">
      <PixelSnow density={0.5} speed={1} wind={0.35} interactive />
    </div>
  );
}
