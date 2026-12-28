// Configure public contact details for Yochanan at build time.
export function getHireContact() {
  const bookingUrl = process.env.HIRE_BOOKING_URL?.trim();
  const email = process.env.HIRE_CONTACT_EMAIL?.trim();

  if (bookingUrl?.startsWith("https://")) {
    return { href: bookingUrl, isBookingLink: true };
  }

  if (!email || !/^[^\s@?]+@[^\s@?]+\.[^\s@?]+$/.test(email)) {
    return null;
  }

  const subject = encodeURIComponent("Introduction request for a project");
  const body = encodeURIComponent(
    "Hello Yochanan,\n\nI'd like to arrange an introduction about a project.\n\nProject summary:\nTimeline:\n",
  );

  return {
    href: `mailto:${email}?subject=${subject}&body=${body}`,
    isBookingLink: false,
  };
}
