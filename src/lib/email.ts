import nodemailer from 'nodemailer';
import { BUSINESS_TZ, formatInstant } from './bookingTime';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendContactEmail = async (data: {
  name: string;
  email: string;
  message: string;
}) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: process.env.EMAIL_USER, // Send to yourself
    replyTo: data.email,
    subject: `New Contact Form Submission from ${data.name.replace(/[\r\n]+/g, ' ')}`,
    html: `
      <h2>New Contact Form Submission</h2>
      <p><strong>Name:</strong> ${escapeHtml(data.name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(data.email)}</p>
      <p><strong>Message:</strong></p>
      <p>${escapeHtml(data.message).replace(/\n/g, '<br>')}</p>
    `,
  };

  return transporter.sendMail(mailOptions);
};

// Visitor-typed text is escaped before it goes into an HTML email.
const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// Times are shown in New York (where availability is set) and, when different,
// in the visitor's own time zone.
const describeTime = (start: Date, visitorTimeZone: string) => {
  const ny = formatInstant(start, BUSINESS_TZ);
  const local = formatInstant(start, visitorTimeZone);
  return ny === local ? ny : `${ny}<br><span style="color:#666">(${local} your time)</span>`;
};

const minutesBetween = (start: Date, end: Date) => Math.round((end.getTime() - start.getTime()) / 60000);

export const sendAppointmentEmail = async (data: {
  name: string;
  email: string;
  topic: string;
  details?: string;
  startTime: Date;
  endTime: Date;
  timezone: string;
}) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: 'shahan24h@gmail.com', // Send to Shahan's email
    replyTo: data.email,
    subject: `New Appointment Request: ${data.topic.replace(/[\r\n]+/g, ' ')}`,
    html: `
      <h2>New Appointment Request</h2>
      <p><strong>Name:</strong> ${escapeHtml(data.name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(data.email)}</p>
      <p><strong>Topic:</strong> ${escapeHtml(data.topic)}</p>
      ${data.details ? `<p><strong>Details:</strong> ${escapeHtml(data.details).replace(/\n/g, '<br>')}</p>` : ''}
      <p><strong>Requested Time:</strong> ${formatInstant(data.startTime, BUSINESS_TZ)}</p>
      <p><strong>Duration:</strong> ${minutesBetween(data.startTime, data.endTime)} minutes</p>
      <p><strong>Visitor's time zone:</strong> ${escapeHtml(data.timezone)} (${formatInstant(data.startTime, data.timezone)})</p>
      <hr>
      <p><em>This is a pending appointment request. Please confirm or reject it from your dashboard.</em></p>
    `,
  };

  return transporter.sendMail(mailOptions);
};

export const sendAppointmentConfirmationEmail = async (data: {
  name: string;
  email: string;
  startTime: Date;
  endTime: Date;
  timezone: string;
  topic: string;
}) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: data.email,
    subject: 'Appointment Request Received - Shahan Ahmed',
    html: `
      <h2>Thank you for your appointment request!</h2>
      <p>Hi ${escapeHtml(data.name)},</p>
      <p>I've received your appointment request for:</p>
      <p><strong>Topic:</strong> ${escapeHtml(data.topic)}</p>
      <p><strong>Requested Time:</strong> ${describeTime(data.startTime, data.timezone)}</p>
      <p><strong>Duration:</strong> ${minutesBetween(data.startTime, data.endTime)} minutes</p>
      <p>I'll review your request and get back to you soon to confirm the appointment.</p>
      <p>Best regards,<br>Shahan Ahmed</p>
    `,
  };

  return transporter.sendMail(mailOptions);
};

/** Sent to the visitor when the appointment is confirmed or declined from the dashboard. */
export const sendAppointmentStatusEmail = async (data: {
  name: string;
  email: string;
  startTime: Date;
  endTime: Date;
  timezone: string;
  topic: string;
  status: 'confirmed' | 'rejected';
}) => {
  const when = describeTime(data.startTime, data.timezone);
  const confirmed = data.status === 'confirmed';

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: data.email,
    subject: confirmed
      ? 'Appointment Confirmed - Shahan Ahmed'
      : 'Appointment Request Update - Shahan Ahmed',
    html: confirmed
      ? `
      <h2>Your appointment is confirmed</h2>
      <p>Hi ${escapeHtml(data.name)},</p>
      <p>Looking forward to talking with you.</p>
      <p><strong>Topic:</strong> ${escapeHtml(data.topic)}</p>
      <p><strong>Time:</strong> ${when}</p>
      <p><strong>Duration:</strong> ${minutesBetween(data.startTime, data.endTime)} minutes</p>
      <p>I'll send the meeting link before the call. If you need to reschedule, just reply to this email.</p>
      <p>Best regards,<br>Shahan Ahmed</p>
    `
      : `
      <h2>About your appointment request</h2>
      <p>Hi ${escapeHtml(data.name)},</p>
      <p>Thank you for reaching out. Unfortunately I'm not able to meet at the time you requested
      (${when}).</p>
      <p>Please feel free to book another time at <a href="https://www.shahanahmed.com/contact#book">shahanahmed.com/contact</a>
      or reply to this email.</p>
      <p>Best regards,<br>Shahan Ahmed</p>
    `,
  };

  return transporter.sendMail(mailOptions);
};
