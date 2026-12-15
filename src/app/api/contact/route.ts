import { NextRequest, NextResponse } from 'next/server';
import { isEmailConfigured, sendContactEmail } from '@/lib/email';
import { isValidEmail, sanitizeString, INPUT_LIMITS } from '@/lib/validation';
import { getClientIp, checkRequestSize } from '@/lib/security';

export async function POST(request: NextRequest) {
  try {
    const sizeCheck = checkRequestSize(request.headers.get('content-length'), 10 * 1024);
    if (!sizeCheck.valid) {
      return NextResponse.json({ success: false, message: sizeCheck.error || 'Request too large' }, { status: 413 });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ success: false, message: 'Invalid request' }, { status: 400 });
    }
    const { name, email, message, website } = body as Record<string, unknown>;

    // Honeypot: real visitors never fill this hidden field.
    if (typeof website === 'string' && website.trim() !== '') {
      console.warn(`Contact honeypot filled from ${getClientIp(request)}`);
      return NextResponse.json({ success: true, message: 'Message sent successfully! I will get back to you soon.' });
    }

    if (typeof name !== 'string' || typeof email !== 'string' || typeof message !== 'string') {
      return NextResponse.json({ success: false, message: 'Name, email, and message are required' }, { status: 400 });
    }

    const cleanName = sanitizeString(name);
    const cleanEmail = sanitizeString(email.toLowerCase());
    const cleanMessage = sanitizeString(message);

    if (!cleanName || cleanName.length < INPUT_LIMITS.name.min || cleanName.length > INPUT_LIMITS.name.max) {
      return NextResponse.json(
        { success: false, message: `Name must be between ${INPUT_LIMITS.name.min} and ${INPUT_LIMITS.name.max} characters` },
        { status: 400 }
      );
    }
    if (!isValidEmail(cleanEmail)) {
      return NextResponse.json({ success: false, message: 'Please provide a valid email address' }, { status: 400 });
    }
    if (cleanMessage.length < INPUT_LIMITS.message.min || cleanMessage.length > INPUT_LIMITS.message.max) {
      return NextResponse.json(
        { success: false, message: `Message must be between ${INPUT_LIMITS.message.min} and ${INPUT_LIMITS.message.max} characters` },
        { status: 400 }
      );
    }

    if (!isEmailConfigured()) {
      console.error('Contact form: EMAIL_USER / EMAIL_PASS are not set.');
      return NextResponse.json(
        { success: false, message: 'The message form is not available right now. Please email me directly.' },
        { status: 503 }
      );
    }

    // Wait for the email: it is the only copy of the message.
    await sendContactEmail({ name: cleanName, email: cleanEmail, message: cleanMessage });

    return NextResponse.json({ success: true, message: 'Message sent successfully! I will get back to you soon.' });
  } catch (error) {
    console.error('Contact form email failed:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to send message. Please try again later, or email me directly.' },
      { status: 500 }
    );
  }
}
