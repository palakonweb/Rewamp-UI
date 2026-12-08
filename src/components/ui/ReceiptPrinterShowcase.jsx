import React from 'react';
import { ReceiptPrinter } from './ReceiptPrinter';

// Just the printer + receipt + print button - not the surrounding
// PaymentStatusScreen page chrome (header, actions, payment method, pay
// button).
export default function ReceiptPrinterShowcase() {
    return (
        <div className="w-full h-full flex items-center justify-center p-6 sm:p-10">
            <div className="w-full max-w-[380px]">
                <ReceiptPrinter />
            </div>
        </div>
    );
}
