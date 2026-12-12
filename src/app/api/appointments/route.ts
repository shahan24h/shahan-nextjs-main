import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Appointment from '@/models/Appointment';
import { sendAppointmentEmail, sendAppointmentConfirmationEmail } from '@/lib/email';
import { getAvailabilityConfig } from '@/lib/availability';
import {
  BUSINESS_TZ,
  bookableSlots,
  businessDayRange,
  businessTimeToInstant,
  instantToBusinessTime,
  isDateKey,
  isTimeKey,
  safeTimeZone,
  scheduledSlots,
} from '@/lib/bookingTime';
import { checkRateLimit, RATE_LIMITS } from '@/lib/rateLimit';

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
      request.headers.get('x-real-ip') ||
      'unknown';
    const rateLimitKey = `${ip}:appointments`;
    const rateLimitResult = checkRateLimit(rateLimitKey, RATE_LIMITS.contact);
    
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { message: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    await connectDB();

    const body = await request.json();
    const { name, email, topic, details, date, time, timezone, website } = body;

    // Honeypot check
    if (website && website.trim() !== '') {
      return NextResponse.json(
        { message: 'Invalid request' },
        { status: 400 }
      );
    }

    // Validation
    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof topic !== 'string' ||
      (details !== undefined && details !== null && typeof details !== 'string') ||
      !name.trim() ||
      !email.trim() ||
      !topic.trim() ||
      !date ||
      !time
    ) {
      return NextResponse.json(
        { message: 'All required fields must be provided' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { message: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Validate name length
    if (name.trim().length < 2 || name.trim().length > 100) {
      return NextResponse.json(
        { message: 'Name must be between 2 and 100 characters' },
        { status: 400 }
      );
    }

    // Validate topic length
    if (topic.trim().length < 3 || topic.trim().length > 200) {
      return NextResponse.json(
        { message: 'Topic must be between 3 and 200 characters' },
        { status: 400 }
      );
    }

    // Validate details length if provided
    if (details && details.trim().length > 1000) {
      return NextResponse.json(
        { message: 'Details must be less than 1000 characters' },
        { status: 400 }
      );
    }

    // Date and time are a New York calendar date and wall-clock time
    // (e.g. "2026-12-14" and "09:30"), exactly as shown on the calendar.
    if (!isDateKey(date) || !isTimeKey(time)) {
      return NextResponse.json(
        { message: 'Invalid date or time format' },
        { status: 400 }
      );
    }

    // Get current availability configuration from database
    const availabilityConfig = await getAvailabilityConfig();

    // The time must be on the schedule for that day…
    if (!scheduledSlots(date, availabilityConfig).includes(time)) {
      return NextResponse.json(
        { message: 'Selected time slot is not available' },
        { status: 400 }
      );
    }

    // …and still inside the booking window (lead time / how far ahead).
    if (!bookableSlots(date, availabilityConfig).includes(time)) {
      return NextResponse.json(
        { message: 'This time is too soon or too far ahead to book. Please pick another time.' },
        { status: 400 }
      );
    }

    const appointmentDate = businessTimeToInstant(date, time);
    const endTime = new Date(appointmentDate.getTime() + availabilityConfig.slotDuration * 60 * 1000);

    // Check for overlapping appointments
    const overlapping = await Appointment.findOne({
      status: { $in: ['pending', 'confirmed'] },
      startTime: { $lt: endTime },
      endTime: { $gt: appointmentDate },
    });

    if (overlapping) {
      return NextResponse.json(
        { message: 'This time slot is already booked. Please select another time.' },
        { status: 409 }
      );
    }

    // Check daily appointment limit (New York calendar day)
    const { start: dayStart, end: dayEnd } = businessDayRange(date);
    const dayAppointments = await Appointment.countDocuments({
      status: { $in: ['pending', 'confirmed'] },
      startTime: { $gte: dayStart, $lt: dayEnd },
    });

    if (dayAppointments >= availabilityConfig.maxAppointmentsPerDay) {
      return NextResponse.json(
        { message: 'Maximum appointments reached for this day. Please select another date.' },
        { status: 409 }
      );
    }

    // Get client IP and user agent
    const ipAddress = ip;
    const userAgent = request.headers.get('user-agent') || '';

    // Create appointment
    const appointment = new Appointment({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      topic: topic.trim(),
      details: details ? details.trim() : '',
      startTime: appointmentDate,
      endTime: endTime,
      timezone: safeTimeZone(timezone),
      status: 'pending',
      ipAddress,
      userAgent
    });

    await appointment.save();

    // Send emails
    try {
      await sendAppointmentEmail({
        name: appointment.name,
        email: appointment.email,
        topic: appointment.topic,
        details: appointment.details,
        startTime: appointment.startTime,
        endTime: appointment.endTime,
        timezone: appointment.timezone
      });

      await sendAppointmentConfirmationEmail({
        name: appointment.name,
        email: appointment.email,
        startTime: appointment.startTime,
        endTime: appointment.endTime,
        timezone: appointment.timezone,
        topic: appointment.topic
      });
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
      // Don't fail the request if email fails
    }

    return NextResponse.json(
      {
        message: 'Appointment request submitted successfully',
        appointmentId: appointment._id
      },
      { status: 201 }
    );

  } catch (error: unknown) {
    console.error('Appointment creation error:', error);

    return NextResponse.json(
      { message: 'Failed to create appointment. Please try again.' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const admin = searchParams.get('admin') === 'true';

    // Admin route - return all appointments with filters
    if (admin) {
      // Verify authentication
      const token = request.headers.get('authorization')?.replace('Bearer ', '');
      
      if (!token) {
        return NextResponse.json(
          { message: 'Unauthorized' },
          { status: 401 }
        );
      }

      const { verifyAccessToken } = await import('@/lib/auth');
      const decoded = verifyAccessToken(token);
      if (!decoded) {
        return NextResponse.json(
          { message: 'Invalid token' },
          { status: 401 }
        );
      }

      // Get filter parameters
      const status = searchParams.get('status');
      const page = parseInt(searchParams.get('page') || '1');
      const limit = parseInt(searchParams.get('limit') || '50');
      const skip = (page - 1) * limit;

      // Build query
      const query: { status?: string } = {};
      if (status) {
        query.status = status;
      }

      // Get appointments with pagination
      const appointments = await Appointment.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

      // Get total count
      const total = await Appointment.countDocuments(query);

      // Get status counts
      const statusCounts = await Appointment.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]);

      const counts: Record<string, number> = {
        pending: 0,
        confirmed: 0,
        rejected: 0,
        cancelled: 0,
        total: total
      };

      statusCounts.forEach((item: { _id: string; count: number }) => {
        counts[item._id] = item.count;
      });

      return NextResponse.json({
        success: true,
        data: {
          appointments,
          pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit)
          },
          counts
        }
      });
    }

    // Public route - return booked slots for a specific date
    if (!date) {
      return NextResponse.json(
        { message: 'Date parameter is required' },
        { status: 400 }
      );
    }

    if (!isDateKey(date)) {
      return NextResponse.json(
        { message: 'Date must be in YYYY-MM-DD format' },
        { status: 400 }
      );
    }

    // Booked slots on this New York calendar day, as "HH:MM" New York times.
    const { start: dayStart, end: dayEnd } = businessDayRange(date);

    const bookedAppointments = await Appointment.find({
      status: { $in: ['pending', 'confirmed'] },
      startTime: { $gte: dayStart, $lt: dayEnd },
    }).select('startTime endTime');

    const bookedSlots = bookedAppointments.map((apt) => instantToBusinessTime(new Date(apt.startTime)).time);

    return NextResponse.json({ bookedSlots, timezone: BUSINESS_TZ }, { status: 200 });

  } catch (error) {
    console.error('Error fetching appointments:', error);
    return NextResponse.json(
      { message: 'Failed to fetch appointments' },
      { status: 500 }
    );
  }
}

