import React from 'react';
import PaymentStatusScreen from './ReceiptPrinter';

export default function ReceiptPrinterShowcase() {
    return (
        <div className="w-full h-full overflow-y-auto no-scrollbar flex items-start justify-center">
            <PaymentStatusScreen />
        </div>
    );
}
