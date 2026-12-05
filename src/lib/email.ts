import { Resend } from 'resend';
import OrderModel from '@/models/Order';

const RESEND_API_KEY = process.env.RESEND_API_KEY;

if (!RESEND_API_KEY) {
  console.warn('[Resend] RESEND_API_KEY not configured. Emails will not be sent.');
}

const resend = RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null;

const SELLER_EMAIL = 'lariindustries@gmail.com';
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'Lari Industries <noreply@lariindustries.live>';

interface ContactInquiryEmailData {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  subject?: string;
  message: string;
  productInterest?: string;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>'"]/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;',
    };
    return entities[character];
  });
}

export async function sendContactInquiryToSeller(inquiry: ContactInquiryEmailData): Promise<boolean> {
  if (!resend) {
    console.error('[Resend] Contact inquiry email not sent: RESEND_API_KEY is not configured');
    return false;
  }

  const subject = inquiry.subject?.trim() || 'General Website Inquiry';
  const safe = {
    name: escapeHtml(inquiry.name),
    email: escapeHtml(inquiry.email),
    phone: escapeHtml(inquiry.phone || 'Not provided'),
    company: escapeHtml(inquiry.company || 'Not provided'),
    subject: escapeHtml(subject),
    message: escapeHtml(inquiry.message).replace(/\n/g, '<br />'),
    productInterest: escapeHtml(inquiry.productInterest || 'Not specified'),
  };

  try {
    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to: SELLER_EMAIL,
      replyTo: inquiry.email,
      subject: `New Contact Inquiry: ${subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 640px; color: #1f2937;">
          <h2 style="margin-bottom: 24px;">New inquiry from Lari Industries website</h2>
          <p><strong>Name:</strong> ${safe.name}</p>
          <p><strong>Email:</strong> ${safe.email}</p>
          <p><strong>Phone:</strong> ${safe.phone}</p>
          <p><strong>Company:</strong> ${safe.company}</p>
          <p><strong>Product interest:</strong> ${safe.productInterest}</p>
          <p><strong>Subject:</strong> ${safe.subject}</p>
          <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
          <p><strong>Message:</strong></p>
          <p style="white-space: normal; line-height: 1.6;">${safe.message}</p>
        </div>
      `,
    });

    console.log('[Resend] Contact inquiry sent:', result.data?.id);
    return true;
  } catch (error) {
    console.error('[Resend] Failed to send contact inquiry:', error);
    return false;
  }
}

export async function sendContactAcknowledgementToCustomer(
  inquiry: ContactInquiryEmailData
): Promise<boolean> {
  if (!resend) {
    console.error('[Resend] Customer acknowledgement not sent: RESEND_API_KEY is not configured');
    return false;
  }

  const name = escapeHtml(inquiry.name);
  const subject = escapeHtml(inquiry.subject?.trim() || 'your inquiry');

  try {
    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to: inquiry.email,
      replyTo: SELLER_EMAIL,
      subject: 'We received your inquiry — Lari Industries',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 640px; color: #1f2937; line-height: 1.6;">
          <h2 style="color: #e74c3c;">Thank you for contacting Lari Industries, ${name}!</h2>
          <p>We have received your inquiry regarding <strong>${subject}</strong>.</p>
          <p>Our sales team in Kanpur will review your request and contact you within 24 hours.</p>
          <p>If you need to add anything, simply reply to this email and our team will receive it.</p>
          <p>Warm regards,<br /><strong>Lari Industries</strong><br />Kanpur, India</p>
        </div>
      `,
    });

    console.log('[Resend] Customer acknowledgement sent:', result.data?.id);
    return true;
  } catch (error) {
    console.error('[Resend] Failed to send customer acknowledgement:', error);
    return false;
  }
}

export async function sendWelcomeEmail(user: { name?: string | null; email: string }): Promise<boolean> {
  if (!resend) {
    console.error('[Resend] Welcome email not sent: RESEND_API_KEY is not configured');
    return false;
  }

  const name = escapeHtml(user.name?.trim() || 'there');

  try {
    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to: user.email,
      subject: 'Welcome to Lari Industries',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 640px; color: #1f2937; line-height: 1.6;">
          <h2 style="color: #e74c3c;">Welcome to Lari Industries, ${name}!</h2>
          <p>Thank you for creating an account with us. Your account is ready, and you can now enjoy a smoother checkout experience and keep track of your orders.</p>
          <p>If you need a product quotation, custom specification, or export assistance, our Kanpur team will be happy to help.</p>
          <p>Warm regards,<br /><strong>Lari Industries</strong><br />Kanpur, India</p>
        </div>
      `,
    });

    console.log('[Resend] Welcome email sent:', result.data?.id);
    return true;
  } catch (error) {
    console.error('[Resend] Failed to send welcome email:', error);
    return false;
  }
}

interface EmailOrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  selectedSize?: string;
}

interface EmailShippingAddress {
  fullName: string;
  email: string;
  phone?: string;
  companyName?: string;
  gstNumber?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state?: string;
  pincode?: string;
  country: string;
}

interface OrderEmailData {
  receiptNumber: string;
  items: EmailOrderItem[];
  subtotal: number;
  discountCode?: string | null;
  discountAmount: number;
  tax: number;
  shipping: number;
  total: number;
  currency: string;
  shippingAddress: EmailShippingAddress;
  status: string;
  paymentMethod?: 'RAZORPAY' | 'ORDER_COPY';
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  createdAt: Date;
}

function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function generateOrderItemsHtml(items: EmailOrderItem[]): string {
  return items
    .map(
      (item) => `
    <tr style="border-bottom: 1px solid #e5e7eb;">
      <td style="padding: 12px 8px;">
        <div style="font-weight: 600; color: #1f2937;">${escapeHtml(item.name)}</div>
        ${item.selectedSize ? `<div style="font-size: 12px; color: #6b7280;">Spec / Size: ${escapeHtml(item.selectedSize)}</div>` : ''}
      </td>
      <td style="padding: 12px 8px; text-align: center; color: #374151;">${item.quantity}</td>
      <td style="padding: 12px 8px; text-align: right; color: #374151;">${formatCurrency(item.price)}</td>
      <td style="padding: 12px 8px; text-align: right; font-weight: 600; color: #1f2937;">${formatCurrency(item.price * item.quantity)}</td>
    </tr>
  `
    )
    .join('');
}

function generateShippingAddressHtml(address: EmailShippingAddress): string {
  return `
    <div style="font-size: 14px; color: #374151; line-height: 1.6;">
      <strong>${escapeHtml(address.fullName)}</strong><br/>
      ${address.companyName ? `${escapeHtml(address.companyName)}<br/>` : ''}
      ${address.gstNumber ? `Tax / GST / VAT ID: <strong>${escapeHtml(address.gstNumber)}</strong><br/>` : ''}
      ${escapeHtml(address.addressLine1)}<br/>
      ${address.addressLine2 ? `${escapeHtml(address.addressLine2)}<br/>` : ''}
      ${escapeHtml(address.city)}${address.state ? `, ${escapeHtml(address.state)}` : ''} ${escapeHtml(address.pincode || '')}<br/>
      ${escapeHtml(address.country)}<br/>
      ${address.phone ? `Phone: ${escapeHtml(address.phone)}<br/>` : ''}
      Email: ${escapeHtml(address.email)}
    </div>
  `;
}

function generatePriceSummaryFooterHtml(order: OrderEmailData, isOrderCopy: boolean): string {
  const destinationLabel = escapeHtml(
    [order.shippingAddress.city, order.shippingAddress.country].filter(Boolean).join(', ')
  );
  const discountRow = order.discountCode
    ? `
    <tr>
      <td colspan="3" style="padding: 10px 8px; text-align: right; color: #059669;">Trade / Promo Discount (${escapeHtml(order.discountCode)})</td>
      <td style="padding: 10px 8px; text-align: right; color: #059669; font-weight: 600;">-${formatCurrency(order.discountAmount)}</td>
    </tr>
  `
    : '';

  const shippingValueHtml =
    order.shipping > 0
      ? formatCurrency(order.shipping)
      : `<span style="color: #b45309; font-size: 12px;">Variable &mdash; Quoted for ${destinationLabel || 'destination address'}</span>`;

  const taxValueHtml =
    order.tax > 0
      ? formatCurrency(order.tax)
      : `<span style="color: #b45309; font-size: 12px;">Variable &mdash; Per ${order.shippingAddress.country === 'India' ? 'applicable GST slab' : 'export / regional taxation slab'}</span>`;

  const totalLabel = isOrderCopy
    ? 'Ex-Works Goods Total (Before Freight &amp; Tax)'
    : 'Goods Value Paid (Ex-Works USD)';

  return `
    <tfoot style="background: #f9fafb;">
      <tr>
        <td colspan="3" style="padding: 12px 8px; text-align: right; color: #374151;">Goods Subtotal (Ex-Works Kanpur)</td>
        <td style="padding: 12px 8px; text-align: right; font-weight: 600; color: #1f2937;">${formatCurrency(order.subtotal)}</td>
      </tr>
      ${discountRow}
      <tr>
        <td colspan="3" style="padding: 10px 8px; text-align: right; color: #374151;">Freight &amp; Shipping Charges</td>
        <td style="padding: 10px 8px; text-align: right; font-weight: 600;">${shippingValueHtml}</td>
      </tr>
      <tr>
        <td colspan="3" style="padding: 10px 8px; text-align: right; color: #374151;">Taxes / GST / Duties</td>
        <td style="padding: 10px 8px; text-align: right; font-weight: 600;">${taxValueHtml}</td>
      </tr>
      <tr style="border-top: 2px solid #e5e7eb;">
        <td colspan="3" style="padding: 16px 8px 12px; text-align: right; color: #1f2937; font-size: 14px; font-weight: 700;">${totalLabel}</td>
        <td style="padding: 16px 8px 12px; text-align: right; color: #dc2626; font-size: 18px; font-weight: 700;">${formatCurrency(order.total)}</td>
      </tr>
    </tfoot>
  `;
}

export async function sendOrderConfirmationToBuyer(order: OrderEmailData): Promise<boolean> {
  if (!resend) {
    console.log('[Resend] Skipping buyer email - Resend not configured');
    return false;
  }

  const isOrderCopy = order.paymentMethod === 'ORDER_COPY' || order.status === 'PROFORMA_REQUESTED';
  const itemsHtml = generateOrderItemsHtml(order.items);
  const shippingHtml = generateShippingAddressHtml(order.shippingAddress);
  const footerHtml = generatePriceSummaryFooterHtml(order, isOrderCopy);
  const safeName = escapeHtml(order.shippingAddress.fullName);

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f9fafb;">
      <div style="max-width: 640px; margin: 0 auto; padding: 20px;">
        <div style="background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); border: 1px solid #e5e7eb;">
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #1c1917 0%, #292524 100%); padding: 28px 24px; border-bottom: 4px solid #dc2626;">
            <p style="margin: 0 0 4px; color: #f59e0b; font-size: 11px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase;">Manufacturer Direct &bull; Est. 2005 &bull; Kanpur, India</p>
            <h1 style="margin: 0; color: #ffffff; font-size: 26px; font-weight: 700;">Lari Industries</h1>
            <p style="margin: 6px 0 0; color: #d6d3d1; font-size: 13px;">${isOrderCopy ? 'Official Checkout Order Copy &amp; Proforma Freight / Tax Request' : 'Commercial Order Confirmation &amp; Ex-Works Receipt'}</p>
          </div>

          <div style="padding: 28px 24px;">
            <h2 style="margin: 0 0 12px; color: #1f2937; font-size: 20px; font-weight: 700;">
              ${isOrderCopy ? 'Order Copy Received &mdash; Freight &amp; Tax Quote Pending' : 'Order Confirmed &mdash; Goods Value Received'}
            </h2>
            <p style="margin: 0 0 20px; color: #4b5563; font-size: 14px; line-height: 1.6;">
              Dear <strong>${safeName}</strong>,<br/>
              ${
                isOrderCopy
                  ? 'Thank you for submitting your checkout order copy to Lari Industries. In line with standard manufacturing &amp; export trade terms, no flat shipping charge or preset tax has been added online. Our Kanpur export &amp; dispatch desk is calculating exact freight charges for your delivery address and applicable taxation slabs, and will share your finalized Proforma Invoice within 24 hours.'
                  : 'Thank you for your order! Your Ex-Works goods payment has been confirmed. Freight charges and regional taxes/GST (where applicable) are variable by destination address and taxation slab and are coordinated directly by our Kanpur dispatch team.'
              }
            </p>

            <!-- Order Details Card -->
            <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px 20px; margin-bottom: 24px;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 6px 0; color: #6b7280; font-size: 13px;">Proforma / Order Ref</td>
                  <td style="padding: 6px 0; text-align: right; font-weight: 700; color: #1f2937; font-family: monospace;">${escapeHtml(order.receiptNumber)}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #6b7280; font-size: 13px;">Tracking Reference</td>
                  <td style="padding: 6px 0; text-align: right; font-weight: 600; color: #1f2937; font-family: monospace; font-size: 12px;">${escapeHtml(order.razorpayOrderId)}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #6b7280; font-size: 13px;">Order Status</td>
                  <td style="padding: 6px 0; text-align: right;">
                    <span style="background: ${isOrderCopy ? '#fef3c7' : '#dcfce7'}; color: ${isOrderCopy ? '#92400e' : '#166534'}; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 700;">${isOrderCopy ? 'ORDER COPY / QUOTE PENDING' : escapeHtml(order.status)}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #6b7280; font-size: 13px;">Trade Terms</td>
                  <td style="padding: 6px 0; text-align: right; font-weight: 600; color: #1f2937; font-size: 13px;">Ex-Works Kanpur (Freight &amp; Tax Variable)</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #6b7280; font-size: 13px;">Date</td>
                  <td style="padding: 6px 0; text-align: right; font-weight: 600; color: #1f2937; font-size: 13px;">${order.createdAt.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</td>
                </tr>
              </table>
            </div>

            <!-- Items Table -->
            <h3 style="margin: 0 0 12px; color: #1f2937; font-size: 15px; font-weight: 700;">Itemized Manufacturing Schedule</h3>
            <div style="overflow-x: auto; border: 1px solid #e5e7eb; border-radius: 8px;">
              <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
                <thead>
                  <tr style="background: #f3f4f6;">
                    <th style="padding: 12px 8px; text-align: left; color: #374151; font-weight: 600; border-bottom: 2px solid #e5e7eb;">Item</th>
                    <th style="padding: 12px 8px; text-align: center; color: #374151; font-weight: 600; border-bottom: 2px solid #e5e7eb;">Qty</th>
                    <th style="padding: 12px 8px; text-align: right; color: #374151; font-weight: 600; border-bottom: 2px solid #e5e7eb;">Unit Price</th>
                    <th style="padding: 12px 8px; text-align: right; color: #374151; font-weight: 600; border-bottom: 2px solid #e5e7eb;">Line Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsHtml}
                </tbody>
                ${footerHtml}
              </table>
            </div>

            <!-- Shipping Address -->
            <h3 style="margin: 24px 0 10px; color: #1f2937; font-size: 15px; font-weight: 700;">Consignee &amp; Delivery Address</h3>
            <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
              ${shippingHtml}
            </div>

            <!-- Next Steps -->
            <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 18px; margin-bottom: 16px;">
              <h4 style="margin: 0 0 10px; color: #92400e; font-size: 14px; font-weight: 700;">Variable Freight &amp; Taxation Notes</h4>
              <ul style="margin: 0; padding-left: 18px; color: #78350f; font-size: 13px; line-height: 1.7;">
                <li><strong>Shipping / Freight:</strong> Calculated by carton weight, CBM volume, and your delivery address (Air Courier, Sea LCL/FCL, or Domestic Surface).</li>
                <li><strong>Taxes / GST / Duties:</strong> Applied strictly per buyer jurisdiction and applicable taxation slabs (or zero-rated export LUT documentation where eligible).</li>
                <li>Need urgent dispatch or custom packaging? Reply to this email or call <strong>+91 99566 75648</strong>.</li>
              </ul>
            </div>
          </div>

          <!-- Footer -->
          <div style="background: #f9fafb; padding: 20px 24px; text-align: center; border-top: 1px solid #e5e7eb;">
            <p style="margin: 0 0 6px; color: #4b5563; font-size: 13px; font-weight: 600;">Lari Industries &mdash; Kanpur, Uttar Pradesh, India</p>
            <p style="margin: 0; color: #9ca3af; font-size: 12px;">Industrial Leather PPE &bull; Raw Hides &amp; Parchment &bull; Direct Factory Export</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to: order.shippingAddress.email,
      replyTo: SELLER_EMAIL,
      subject: isOrderCopy
        ? `Order Copy & Proforma Quote Request — ${order.receiptNumber} | Lari Industries`
        : `Order Confirmed — ${order.receiptNumber} | Lari Industries`,
      html,
    });

    console.log('[Resend] Buyer email sent:', result.data?.id);
    return true;
  } catch (error) {
    console.error('[Resend] Failed to send buyer email:', error);
    return false;
  }
}

export async function sendOrderNotificationToSeller(order: OrderEmailData): Promise<boolean> {
  if (!resend) {
    console.log('[Resend] Skipping seller email - Resend not configured');
    return false;
  }

  const isOrderCopy = order.paymentMethod === 'ORDER_COPY' || order.status === 'PROFORMA_REQUESTED';
  const itemsHtml = generateOrderItemsHtml(order.items);
  const shippingHtml = generateShippingAddressHtml(order.shippingAddress);
  const footerHtml = generatePriceSummaryFooterHtml(order, isOrderCopy);

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f9fafb;">
      <div style="max-width: 640px; margin: 0 auto; padding: 20px;">
        <div style="background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); border: 1px solid #e5e7eb;">
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #1f2937 0%, #374151 100%); padding: 28px 24px; text-align: center;">
            <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 700;">
              ${isOrderCopy ? 'New Checkout Order Copy (Quote Freight &amp; Tax)' : 'New Paid Order Received'}
            </h1>
            <p style="margin: 8px 0 0; color: #d1d5db; font-size: 13px;">Lari Industries &mdash; Manufacturing &amp; Export Desk</p>
          </div>

          <!-- Alert Banner -->
          <div style="background: #fef3c7; border-bottom: 1px solid #fcd34d; padding: 14px 24px; text-align: center;">
            <span style="color: #92400e; font-weight: 600; font-size: 14px;">
              ${isOrderCopy ? `Action: Calculate shipping &amp; tax slab quote for ${escapeHtml(order.receiptNumber)}` : `Confirmed goods payment &mdash; ${escapeHtml(order.receiptNumber)}`}
            </span>
          </div>

          <!-- Order Details -->
          <div style="padding: 28px 24px;">
            <div style="background: #f9fafb; border-radius: 8px; padding: 18px; margin-bottom: 24px;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 6px 0; color: #6b7280; font-size: 13px;">Order / Proforma Ref</td>
                  <td style="padding: 6px 0; text-align: right; font-weight: 700; color: #1f2937; font-family: monospace;">${escapeHtml(order.receiptNumber)}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #6b7280; font-size: 13px;">Internal Order ID</td>
                  <td style="padding: 6px 0; text-align: right; font-weight: 600; color: #1f2937; font-family: monospace; font-size: 12px;">${escapeHtml(order.razorpayOrderId)}</td>
                </tr>
                ${order.razorpayPaymentId ? `
                <tr>
                  <td style="padding: 6px 0; color: #6b7280; font-size: 13px;">Razorpay Payment ID</td>
                  <td style="padding: 6px 0; text-align: right; font-weight: 600; color: #1f2937; font-family: monospace; font-size: 12px;">${escapeHtml(order.razorpayPaymentId)}</td>
                </tr>
                ` : ''}
                <tr>
                  <td style="padding: 6px 0; color: #6b7280; font-size: 13px;">Status</td>
                  <td style="padding: 6px 0; text-align: right;">
                    <span style="background: ${isOrderCopy ? '#fef3c7' : '#dcfce7'}; color: ${isOrderCopy ? '#92400e' : '#166534'}; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 700;">${isOrderCopy ? 'ORDER COPY / QUOTE NEEDED' : escapeHtml(order.status)}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #6b7280; font-size: 13px;">Order Date</td>
                  <td style="padding: 6px 0; text-align: right; font-weight: 600; color: #1f2937; font-size: 13px;">${order.createdAt.toLocaleString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #6b7280; font-size: 13px;">Goods Value (Ex-Works)</td>
                  <td style="padding: 6px 0; text-align: right; font-weight: 700; color: #dc2626; font-size: 17px;">${formatCurrency(order.total)}</td>
                </tr>
              </table>
            </div>

            <!-- Customer Info -->
            <h3 style="margin: 0 0 12px; color: #1f2937; font-size: 15px; font-weight: 700;">Customer &amp; Consignee Details</h3>
            <div style="background: #f9fafb; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
              ${shippingHtml}
            </div>

            <!-- Items Table -->
            <h3 style="margin: 0 0 12px; color: #1f2937; font-size: 15px; font-weight: 700;">Items Requested</h3>
            <div style="overflow-x: auto; border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 24px;">
              <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
                <thead>
                  <tr style="background: #f3f4f6;">
                    <th style="padding: 12px 8px; text-align: left; color: #374151; font-weight: 600; border-bottom: 2px solid #e5e7eb;">Product</th>
                    <th style="padding: 12px 8px; text-align: center; color: #374151; font-weight: 600; border-bottom: 2px solid #e5e7eb;">Qty</th>
                    <th style="padding: 12px 8px; text-align: right; color: #374151; font-weight: 600; border-bottom: 2px solid #e5e7eb;">Unit Price</th>
                    <th style="padding: 12px 8px; text-align: right; color: #374151; font-weight: 600; border-bottom: 2px solid #e5e7eb;">Line Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsHtml}
                </tbody>
                ${footerHtml}
              </table>
            </div>

            <!-- Action Required -->
            <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 18px;">
              <h4 style="margin: 0 0 10px; color: #991b1b; font-size: 14px; font-weight: 700;">Seller Next Steps</h4>
              <ul style="margin: 0; padding-left: 18px; color: #991b1b; font-size: 13px; line-height: 1.7;">
                <li>Calculate gross/volumetric weight and quote exact freight for <strong>${escapeHtml(order.shippingAddress.city)}, ${escapeHtml(order.shippingAddress.country)}</strong>.</li>
                <li>Determine applicable tax / GST / export LUT slab based on consignee address &amp; tax ID.</li>
                <li>Reply directly to <strong>${escapeHtml(order.shippingAddress.email)}</strong> with the finalized Proforma Invoice including shipping &amp; taxes.</li>
              </ul>
            </div>
          </div>

          <!-- Footer -->
          <div style="background: #f9fafb; padding: 20px 24px; text-align: center; border-top: 1px solid #e5e7eb;">
            <p style="margin: 0 0 6px; color: #6b7280; font-size: 13px;">Lari Industries &mdash; Internal Order Management</p>
            <p style="margin: 0; color: #9ca3af; font-size: 12px;">Kanpur Manufacturing &amp; Export Division</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to: SELLER_EMAIL,
      replyTo: order.shippingAddress.email,
      subject: isOrderCopy
        ? `New Order Copy (Quote Shipping & Tax): ${order.receiptNumber} — ${formatCurrency(order.total)}`
        : `New Paid Order: ${order.receiptNumber} — ${formatCurrency(order.total)}`,
      html,
    });

    console.log('[Resend] Seller notification sent:', result.data?.id);
    return true;
  } catch (error) {
    console.error('[Resend] Failed to send seller notification:', error);
    return false;
  }
}

export async function sendOrderConfirmationEmails(order: OrderEmailData): Promise<{ buyer: boolean; seller: boolean }> {
  const [buyerResult, sellerResult] = await Promise.allSettled([
    sendOrderConfirmationToBuyer(order),
    sendOrderNotificationToSeller(order),
  ]);

  return {
    buyer: buyerResult.status === 'fulfilled' ? buyerResult.value : false,
    seller: sellerResult.status === 'fulfilled' ? sellerResult.value : false,
  };
}
