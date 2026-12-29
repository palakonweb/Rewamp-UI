import PixelCloud from './backgrounds/PixelCloud';

export default function PixelCloudBackgroundShowcase() {
  return (
    <div className="relative w-full h-full rounded-[24px] overflow-hidden bg-[#3876ba] shadow-2xl">
      <PixelCloud
        cloudColor="#fbf8f2"
        skyTopColor="#3876ba"
        skyBottomColor="#8cbfe8"
        speed={1}
        count={6}
        pixelSize={6}
      />
    </div>
  );
}
