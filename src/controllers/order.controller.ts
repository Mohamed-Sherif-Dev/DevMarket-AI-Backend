import { Request, Response } from "express"
import Stripe from "stripe"
import { Order } from "../models/Orders"
import { Product } from "../models/Product"
import { sendOrderConfirmationEmail } from "../utils/email"
import { successResponse, errorResponse } from "../utils/response"
import { AuthRequest } from "../middlewares/auth.middleware"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

// ── Create Checkout Session ───────────────────────────────
export async function createCheckout(req: AuthRequest, res: Response) {
  try {
    const { productIds } = req.body

    if (!productIds || !productIds.length) {
      return errorResponse(res, "No products provided", 400)
    }

    const products = await Product.find({ _id: { $in: productIds } })

    if (products.length !== productIds.length) {
      return errorResponse(res, "Some products not found", 404)
    }

    const total = products.reduce((acc, p) => acc + p.price, 0)

    // Create pending order
    const order = await Order.create({
      user: req.user._id,
      items: products.map(p => ({
        product: p._id,
        price: p.price,
      })),
      total,
      status: "PENDING",
    })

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
    })

    await Order.findByIdAndUpdate(order._id, { stripeId: session.id })

    return successResponse(res, { url: session.url, orderId: order._id })
  } catch {
    return errorResponse(res, "Checkout failed", 500)
  }
}

// ── Stripe Webhook ────────────────────────────────────────
export async function stripeWebhook(req: Request, res: Response) {
  const sig = req.headers["stripe-signature"]!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch {
    return res.status(400).json({ error: "Webhook signature verification failed" })
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session 
    const orderId = session.metadata?.orderId

    if (orderId) {
      const order = await Order.findByIdAndUpdate(
        orderId,
        { status: "PAID" },
        { new: true }
      ).populate("user").populate("items.product")

      if (order) {
        // Update download counts
        await Product.updateMany(
          { _id: { $in: order.items.map(i => i.product) } },
          { $inc: { downloads: 1 } }
        )

        // Send confirmation email
        const user = order.user as any
        const items = order.items.map((i: any) => ({
          title: i.product.title,
          price: i.price,
        }))
        await sendOrderConfirmationEmail(user.email, orderId, items)
      }
    }
  }

  res.json({ received: true })
}

// ── Get My Orders ─────────────────────────────────────────
export async function getMyOrders(req: AuthRequest, res: Response) {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate("items.product", "title image price fileUrl")
      .sort({ createdAt: -1 })

    return successResponse(res, orders)
  } catch {
    return errorResponse(res, "Failed to get orders", 500)
  }
}

// ── Get Single Order ──────────────────────────────────────
export async function getOrder(req: AuthRequest, res: Response) {
  try {
    const order = await Order.findById(req.params.id)
      .populate("items.product", "title image price fileUrl description")

    if (!order) return errorResponse(res, "Order not found", 404)

    if (order.user.toString() !== req.user._id.toString() && req.user.role !== "ADMIN") {
      return errorResponse(res, "Not authorized", 403)
    }

    return successResponse(res, order)
  } catch {
    return errorResponse(res, "Failed to get order", 500)
  }
}

// ── Get Download Link ─────────────────────────────────────
export async function getDownloadLink(req: AuthRequest, res: Response) {
  try {
    const { orderId, productId } = req.params

    const order = await Order.findOne({
      _id: orderId,
      user: req.user._id,
      status: "PAID",
    }).populate("items.product")

    if (!order) return errorResponse(res, "Order not found or not paid", 404)

    const item = order.items.find(
      (i: any) => i.product._id.toString() === productId
    ) as any

    if (!item) return errorResponse(res, "Product not in order", 404)

    return successResponse(res, {
      downloadUrl: item.product.fileUrl,
      productTitle: item.product.title,
    })
  } catch {
    return errorResponse(res, "Failed to get download link", 500)
  }
}

// ── Admin — Get All Orders ────────────────────────────────
export async function getAllOrders(req: AuthRequest, res: Response) {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate("items.product", "title price")
      .sort({ createdAt: -1 })

    const revenue = orders
      .filter(o => o.status === "PAID")
      .reduce((acc, o) => acc + o.total, 0)

    return successResponse(res, { orders, revenue })
  } catch {
    return errorResponse(res, "Failed to get orders", 500)
  }
}