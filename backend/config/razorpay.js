import Razorpay from 'razorpay';
import 'dotenv/config';

const keyId = process.env.RAZORPAY_KEY_ID?.trim();
const keySecret = (process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_SECRET)?.trim();

export const hasRazorpayCredentials = Boolean(keyId && keySecret && /^rzp_(test|live)_/.test(keyId));

const razorpayInstance = new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
});

export default razorpayInstance;
