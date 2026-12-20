import PixelCloud from './backgrounds/PixelCloud';


export default function PixelCloudBackgroundShowcase() {

    return (
        <div className="w-full h-full flex flex-col">
            {/* PREVIEW SECTION - live PixelCloud (three.js / WebGL) */}
            <div className="relative w-full flex-1 min-h-0 rounded-[24px] overflow-hidden border border-black/5 dark:border-white/10 bg-[#3876ba] shadow-2xl">
                <div className="absolute inset-0 z-0">
                    <PixelCloud
                        cloudColor="#fbf8f2"
                        skyTopColor="#3876ba"
                        skyBottomColor="#8cbfe8"
                        speed={1}
                        count={6}
                        pixelSize={6}
                    />
                </div>
            </div>

            {/* PROMPT CARD */}
<p className="mt-3 shrink-0 text-[11px] text-black/40 dark:text-white/40 text-center">
                Requires the <code className="font-mono">three</code> package.
            </p>
        </div>
    );
}
