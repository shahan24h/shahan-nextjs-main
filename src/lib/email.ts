import nodemailer from 'nodemailer';

// Messages from the contact form are emailed to you; nothing is stored.
// Needs EMAIL_USER (your Gmail address) and EMAIL_PASS (a Gmail app password).

export const isEmailConfigured = () => Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Visitor-typed text is escaped before it goes into an HTML email.
const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const oneLine = (value: string) => value.replace(/[\r\n]+/g, ' ').trim();

export const sendContactEmail = async (data: { name: string; email: string; message: string }) => {
  return transporter.sendMail({
    from: { name: 'shahanahmed.com', address: process.env.EMAIL_USER as string },
    to: process.env.EMAIL_USER,
    replyTo: { name: oneLine(data.name), address: oneLine(data.email) },
    subject: `New message from ${oneLine(data.name)}`,
    text: `From: ${oneLine(data.name)} <${oneLine(data.email)}>\n\n${data.message}`,
    html: `
      <p><strong>From:</strong> ${escapeHtml(data.name)} &lt;${escapeHtml(data.email)}&gt;</p>
      <p>${escapeHtml(data.message).replace(/\n/g, '<br>')}</p>
      <p style="color:#888;font-size:12px">Sent from the contact form on shahanahmed.com. Reply to this email to answer.</p>
    `,
  });
};
