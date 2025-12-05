import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log('[Checkout] Request body:', body);
    
    // Now accepts orderId (for Story Page) OR variantId (for Pricing Page, though we redirected logic)
    // But mainly we need orderId to link payment to the specific order
    const { variantId, orderId } = body;

    // Use environment variable for Variant ID if not provided directly (Story Page case)
    const finalVariantId = variantId || process.env.NEXT_PUBLIC_LEMONSQUEEZY_VARIANT_ID;

    if (!finalVariantId) {
      console.error('[Checkout] Missing variantId');
      return NextResponse.json({ message: 'Missing variantId configuration' }, { status: 400 });
    }

    const storeId = process.env.LEMONSQUEEZY_STORE_ID;
    const apiKey = process.env.LEMONSQUEEZY_API_KEY;

    if (!storeId || !apiKey) {
      console.error('[Checkout] Missing Lemon Squeezy env vars', { storeId: !!storeId, apiKey: !!apiKey });
      return NextResponse.json({ message: 'Server configuration error' }, { status: 500 });
    }

    // Custom Data to pass to Lemon Squeezy (so Webhook knows which Order ID to update)
    const customData = orderId ? { order_id: orderId } : { source: 'pricing_page' };

    // Get redirect URL - if orderId exists, redirect to the card page
    let redirectUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/?payment=success`;
    if (orderId) {
      try {
        const slug = await db.getStorySlugByOrderId(orderId);
        console.log('[Checkout] Found slug for orderId:', orderId, '→', slug);
        if (slug) {
          // Redirect directly to card page with payment success flag
          redirectUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/s/${slug}?payment=success`;
        } else {
          console.warn('[Checkout] No slug found for orderId:', orderId);
        }
      } catch (dbError) {
        console.error('[Checkout] DB error getting slug:', dbError);
        // Continue with default redirect URL
      }
    }
    
    console.log('[Checkout] Final redirect URL:', redirectUrl);

    // Create Checkout via Lemon Squeezy API
    const response = await axios.post(
      'https://api.lemonsqueezy.com/v1/checkouts',
      {
        data: {
          type: 'checkouts',
          attributes: {
            checkout_data: {
              custom: customData, // Pass orderId here!
            },
            product_options: {
                // Optional: Redirect after purchase
                redirect_url: redirectUrl,
            }
          },
          relationships: {
            store: {
              data: {
                type: 'stores',
                id: storeId,
              },
            },
            variant: {
              data: {
                type: 'variants',
                id: finalVariantId.toString(),
              },
            },
          },
        },
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/vnd.api+json',
          Accept: 'application/vnd.api+json',
        },
      }
    );

    const checkoutUrl = response.data.data.attributes.url;

    return NextResponse.json({ url: checkoutUrl });
  } catch (error: any) {
    console.error('[Checkout] Error:', {
      message: error.message,
      response: error.response?.data,
      stack: error.stack
    });
    return NextResponse.json(
      { 
        message: 'Failed to create checkout', 
        error: error.message,
        details: error.response?.data 
      },
      { status: 500 }
    );
  }
}
