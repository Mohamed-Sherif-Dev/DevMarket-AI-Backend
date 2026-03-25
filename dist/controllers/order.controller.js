"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCheckout = createCheckout;
exports.stripeWebhook = stripeWebhook;
exports.getMyOrders = getMyOrders;
exports.getOrder = getOrder;
exports.getDownloadLink = getDownloadLink;
exports.getAllOrders = getAllOrders;
const stripe_1 = __importDefault(require("stripe"));
const Orders_1 = require("../models/Orders");
const Product_1 = require("../models/Product");
const email_1 = require("../utils/email");
const response_1 = require("../utils/response");
const stripe = new stripe_1.default(process.env.STRIPE_SECRET_KEY);
// ── Create Checkout Session ───────────────────────────────
async function createCheckout(req, res) {
    try {
        const { productIds } = req.body;
        if (!productIds || !productIds.length) {
            return (0, response_1.errorResponse)(res, "No products provided", 400);
        }
        const products = await Product_1.Product.find({ _id: { $in: productIds } });
        if (products.length !== productIds.length) {
            return (0, response_1.errorResponse)(res, "Some products not found", 404);
        }
        const total = products.reduce((acc, p) => acc + p.price, 0);
        // Create pending order
        const order = await Orders_1.Order.create({
            user: req.user._id,
            items: products.map(p => ({
                product: p._id,
                price: p.price,
            })),
            total,
            status: "PENDING",
        });
        // Stripe session
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            line_items: products.map(p => ({
                price_data: {
                    currency: "usd",
                    product_data: {
                        name: p.title,
                        images: p.image ? [p.image] : [],
                    },
                    unit_amount: Math.round(p.price * 100),
                },
                quantity: 1,
            })),
            mode: "payment",
            success_url: `${process.env.CLIENT_URL}/orders/${order._id}?success=true`,
            cancel_url: `${process.env.CLIENT_URL}/cart?cancelled=true`,
            metadata: { orderId: order._id.toString() },
        });
        await Orders_1.Order.findByIdAndUpdate(order._id, { stripeId: session.id });
        return (0, response_1.successResponse)(res, { url: session.url, orderId: order._id });
    }
    catch {
        return (0, response_1.errorResponse)(res, "Checkout failed", 500);
    }
}
// ── Stripe Webhook ────────────────────────────────────────
async function stripeWebhook(req, res) {
    const sig = req.headers["stripe-signature"];
    let event;
    try {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    }
    catch {
        return res.status(400).json({ error: "Webhook signature verification failed" });
    }
    if (event.type === "checkout.session.completed") {
        const session = event.data.object;
        const orderId = session.metadata?.orderId;
        if (orderId) {
            const order = await Orders_1.Order.findByIdAndUpdate(orderId, { status: "PAID" }, { new: true }).populate("user").populate("items.product");
            if (order) {
                // Update download counts
                await Product_1.Product.updateMany({ _id: { $in: order.items.map(i => i.product) } }, { $inc: { downloads: 1 } });
                // Send confirmation email
                const user = order.user;
                const items = order.items.map((i) => ({
                    title: i.product.title,
                    price: i.price,
                }));
                await (0, email_1.sendOrderConfirmationEmail)(user.email, orderId, items);
            }
        }
    }
    res.json({ received: true });
}
// ── Get My Orders ─────────────────────────────────────────
async function getMyOrders(req, res) {
    try {
        const orders = await Orders_1.Order.find({ user: req.user._id })
            .populate("items.product", "title image price fileUrl")
            .sort({ createdAt: -1 });
        return (0, response_1.successResponse)(res, orders);
    }
    catch {
        return (0, response_1.errorResponse)(res, "Failed to get orders", 500);
    }
}
// ── Get Single Order ──────────────────────────────────────
async function getOrder(req, res) {
    try {
        const order = await Orders_1.Order.findById(req.params.id)
            .populate("items.product", "title image price fileUrl description");
        if (!order)
            return (0, response_1.errorResponse)(res, "Order not found", 404);
        if (order.user.toString() !== req.user._id.toString() && req.user.role !== "ADMIN") {
            return (0, response_1.errorResponse)(res, "Not authorized", 403);
        }
        return (0, response_1.successResponse)(res, order);
    }
    catch {
        return (0, response_1.errorResponse)(res, "Failed to get order", 500);
    }
}
// ── Get Download Link ─────────────────────────────────────
async function getDownloadLink(req, res) {
    try {
        const { orderId, productId } = req.params;
        const order = await Orders_1.Order.findOne({
            _id: orderId,
            user: req.user._id,
            status: "PAID",
        }).populate("items.product");
        if (!order)
            return (0, response_1.errorResponse)(res, "Order not found or not paid", 404);
        const item = order.items.find((i) => i.product._id.toString() === productId);
        if (!item)
            return (0, response_1.errorResponse)(res, "Product not in order", 404);
        return (0, response_1.successResponse)(res, {
            downloadUrl: item.product.fileUrl,
            productTitle: item.product.title,
        });
    }
    catch {
        return (0, response_1.errorResponse)(res, "Failed to get download link", 500);
    }
}
// ── Admin — Get All Orders ────────────────────────────────
async function getAllOrders(req, res) {
    try {
        const orders = await Orders_1.Order.find()
            .populate("user", "name email")
            .populate("items.product", "title price")
            .sort({ createdAt: -1 });
        const revenue = orders
            .filter(o => o.status === "PAID")
            .reduce((acc, o) => acc + o.total, 0);
        return (0, response_1.successResponse)(res, { orders, revenue });
    }
    catch {
        return (0, response_1.errorResponse)(res, "Failed to get orders", 500);
    }
}
//# sourceMappingURL=order.controller.js.map