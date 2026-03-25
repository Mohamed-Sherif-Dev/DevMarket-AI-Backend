export declare function sendVerificationEmail(email: string, token: string): Promise<void>;
export declare function sendPasswordResetEmail(email: string, token: string): Promise<void>;
export declare function sendOrderConfirmationEmail(email: string, orderId: string, items: {
    title: string;
    price: number;
}[]): Promise<void>;
//# sourceMappingURL=email.d.ts.map