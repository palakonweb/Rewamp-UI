import React from 'react';
import { ReceiptPrinter } from './ReceiptPrinter';

// Just the printer + receipt + print button - not the surrounding
// PaymentStatusScreen page chrome (header, actions, payment method, pay
// button).
export default function ReceiptPrinterShowcase() {
    return (
        // items-start, not items-center: the stage is much taller than the
        // preview frame, and centering it vertically was pushing the
        // printer - which sits at the very top of the stage - up above the
        // visible area entirely. Anchoring to the top plus a scrollable
        // frame keeps the printer in view and lets the receipt scroll into
        // sight as it prints.
        <div className="w-full h-full flex items-start justify-center overflow-y-auto no-scrollbar p-6 sm:p-10">
            <div className="w-full max-w-[300px] shrink-0">
                {/* Narrower paper than the 300px default so the whole
                    printer + receipt reads at preview scale. */}
                <ReceiptPrinter paperWidth={232} />
            </div>
        </div>
    );
}
