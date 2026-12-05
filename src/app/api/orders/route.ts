import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import mongoose from 'mongoose';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Order from '@/models/Order';
import { products } from '@/data/products';
import { VALID_PROMO_CODES, getMinOrderQuantity, getMinOrderLabel } from '@/lib/utils';
import { sendOrderConfirmationEmails } from '@/lib/email';

export const dynamic = 'force-dynamic';

function generateProformaReceiptNumber(): string {
  const year = new Date().getFullYear();
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `LARI-PI-${year}-${ts}${rand}`;
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const requestedEmail = searchParams.get('email')?.trim().toLowerCase();
    const orderId = searchParams.get('orderId')?.trim();
    const sessionEmail = session.user.email.toLowerCase();
    const isAdmin = session.user.role === 'admin';

    await connectDB();

    if (orderId) {
      const lookupFilter = mongoose.Types.ObjectId.isValid(orderId)
        ? { $or: [{ razorpayOrderId: orderId }, { _id: orderId }] }
        : { razorpayOrderId: orderId };

      const order: any = await Order.findOne(lookupFilter)
        .select('-razorpaySignature -__v')
        .lean();

      if (!order) {
        return NextResponse.json({ error: 'Order not found' }, { status: 404 });
      }

      if (!isAdmin && order.shippingAddress?.email?.toLowerCase() !== sessionEmail) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }

      return NextResponse.json({
        order: { ...order, id: String(order.razorpayOrderId || order._id) },
      });
    }

    const targetEmail = isAdmin && requestedEmail ? requestedEmail : sessionEmail;
    const rawOrders: any[] = await Order.find({ 'shippingAddress.email': targetEmail })
      .sort({ createdAt: -1 })
      .limit(50)
      .select('-razorpaySignature -__v')
      .lean();

    const orders = rawOrders.map((order) => ({
      ...order,
      id: String(order.razorpayOrderId || order._id),
    }));

    return NextResponse.json({ orders });
  } catch (error: any) {
    console.error('[GET /api/orders]', error);
    return NextResponse.json({ error: 'Failed to retrieve orders' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { items, discountCode, shippingAddress, notes } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'At least one item is required to generate an order copy.' },
        { status: 400 }
      );
    }

    if (
      !shippingAddress?.fullName?.trim() ||
      !shippingAddress?.email?.trim() ||
      !shippingAddress?.addressLine1?.trim() ||
      !shippingAddress?.city?.trim() ||
      !shippingAddress?.country?.trim()
    ) {
      return NextResponse.json(
        { error: 'Please complete all mandatory shipping address fields to quote freight and applicable taxes.' },
        { status: 400 }
      );
    }

    const catalog = new Map(products.map((p) => [p.id, p]));
    const normalizedItems = items.map(
      (item: { id?: unknown; qty?: unknown; selectedSize?: unknown }) => ({
        product: catalog.get(String(item.id)),
        quantity: Number(item.qty),
        selectedSize: item.selectedSize as string | undefined,
      })
    );

    if (
      normalizedItems.some(
        ({ product, quantity }) =>
          !product || !Number.isInteger(quantity) || quantity < 1 || quantity > 10000
      )
    ) {
      return NextResponse.json(
        { error: 'One or more order items are invalid.' },
        { status: 400 }
      );
    }

    const hasCustomQuote = normalizedItems.some(({ product }) => product!.isCustomQuote);
    if (hasCustomQuote) {
      return NextResponse.json(
        {
          error:
            'Custom Quote items require direct specification review. Please submit a request via the Contact page.',
        },
        { status: 422 }
      );
    }

    const moqViolation = normalizedItems.find(
      ({ product, quantity }) => quantity < getMinOrderQuantity(product!.category)
    );
    if (moqViolation) {
      return NextResponse.json(
        {
          error: `Minimum order quantity for ${moqViolation.product!.name} (${moqViolation.product!.category}) is ${getMinOrderLabel(moqViolation.product!.category)}.`,
        },
        { status: 400 }
      );
    }

    const subtotal = Number(
      normalizedItems
        .reduce((sum, { product, quantity }) => sum + product!.price * quantity, 0)
        .toFixed(2)
    );
    const promo =
      typeof discountCode === 'string'
        ? VALID_PROMO_CODES[discountCode.trim().toUpperCase()]
        : undefined;
    const discountAmount = Number(((subtotal * (promo?.percent || 0)) / 100).toFixed(2));
    const total = Number(Math.max(0, subtotal - discountAmount).toFixed(2));

    const receiptNumber = generateProformaReceiptNumber();
    const orderId = `LARI-ORD-${Date.now().toString(36).toUpperCase()}`;
    const createdAt = new Date();

    const normalizedAddress = {
      fullName: String(shippingAddress.fullName).trim(),
      email: String(shippingAddress.email).trim().toLowerCase(),
      phone: shippingAddress.phone ? String(shippingAddress.phone).trim() : '',
      companyName: shippingAddress.companyName ? String(shippingAddress.companyName).trim() : undefined,
      gstNumber: shippingAddress.gstNumber ? String(shippingAddress.gstNumber).trim() : undefined,
      addressLine1: String(shippingAddress.addressLine1).trim(),
      addressLine2: shippingAddress.addressLine2 ? String(shippingAddress.addressLine2).trim() : undefined,
      city: String(shippingAddress.city).trim(),
      state: shippingAddress.state ? String(shippingAddress.state).trim() : '',
      pincode: shippingAddress.pincode ? String(shippingAddress.pincode).trim() : '',
      country: String(shippingAddress.country).trim(),
    };

    const orderItems = normalizedItems.map(({ product, quantity, selectedSize }) => ({
      productId: product!.id,
      name: product!.name,
      price: product!.price,
      quantity,
      image: product!.image,
      selectedSize,
    }));

    const emailData = {
      receiptNumber,
      items: orderItems,
      subtotal,
      discountCode: promo ? discountCode.trim().toUpperCase() : null,
      discountAmount,
      tax: 0,
      shipping: 0,
      total,
      currency: 'USD',
      shippingAddress: normalizedAddress,
      status: 'PROFORMA_REQUESTED',
      paymentMethod: 'ORDER_COPY' as const,
      razorpayOrderId: orderId,
      createdAt,
    };

    const emailResults = await sendOrderConfirmationEmails(emailData);

    try {
      await connectDB();
      await Order.create({
        receiptNumber,
        razorpayOrderId: orderId,
        razorpayPaymentId: '',
        razorpaySignature: '',
        items: orderItems,
        subtotal,
        discountCode: emailData.discountCode,
        discountAmount,
        tax: 0,
        shipping: 0,
        total,
        currency: 'USD',
        shippingAddress: normalizedAddress,
        status: 'PENDING',
        paymentMethod: 'ORDER_COPY',
        webhookVerified: false,
        emailsSent: emailResults.buyer || emailResults.seller,
        notes: typeof notes === 'string' ? notes : 'Checkout Order Copy — Variable freight & tax quote requested',
      });
    } catch (dbErr) {
      console.error('[MongoDB] Failed to persist ORDER_COPY:', dbErr);
    }

    return NextResponse.json({
      success: true,
      orderId,
      receiptNumber,
      subtotal,
      discountAmount,
      tax: 0,
      shipping: 0,
      total,
      emailsSent: emailResults,
      message: 'Official order copy sent. Freight and applicable taxes will be quoted based on your delivery address and tax slab.',
    });
  } catch (error: any) {
    console.error('[POST /api/orders]', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to submit order copy' },
      { status: 500 }
    );
  }
}
