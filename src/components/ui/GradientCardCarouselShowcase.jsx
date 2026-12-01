import React from 'react';
import GradientCardCarousel from './GradientCardCarousel';

export default function GradientCardCarouselShowcase() {
    return (
        <div className="w-full h-full flex items-center justify-center">
            <div className="relative w-full h-full flex flex-col items-center justify-center select-none">
                <GradientCardCarousel height={460} autoplay={14} />
            </div>
        </div>
    );
}
