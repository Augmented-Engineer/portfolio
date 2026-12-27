export interface BookingNotification {
    id: string;
    tableLabel: string;
    guests: number;
    datetime: string;
    name: string;
    phone: string;
    comment?: string | null;
}
export declare function sendBookingToTelegram(booking: BookingNotification): Promise<void>;
export declare function startTelegramBot(): void;
//# sourceMappingURL=telegram.d.ts.map