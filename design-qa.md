# Hire page design review

## Evidence

- Reference: [Selected studio concept](docs/design/studio-reference.png), 1487 × 1058 pixels
- Desktop render: [Hire page](docs/design/hire-desktop.png), 1487 × 1058 CSS pixels at 1×
- Mobile render: [Hire page](docs/design/hire-mobile.png), 390 × 844 CSS pixels at 1×
- State: initial page, light studio palette. The desktop reference and render use the same viewport dimensions. The mobile layout is a responsive adaptation of the desktop concept.

## Review

The desktop comparison covers typography, spacing, color, imagery, icons, and copy. The first render had a taller hero and a two-line headline. The revised render uses the three-line headline, a wider process illustration, tighter section spacing, and matching service icons.

The studio palette and layout follow the reference. The process illustration is a newly generated matching asset. The selected-work section uses the portfolio's existing project illustrations and real project descriptions. The requested button label is **Book an Introduction**. The Next.js development indicator visible in the screenshots does not appear in production.

The mobile render has a single-column hero and service list, with no horizontal overflow at the checked viewport. The introduction action reaches the contact section and its email link targets the configured Yochanan address.

## Follow-up

The deployment must set `HIRE_CONTACT_EMAIL` or `HIRE_BOOKING_URL` before building. Without either, the page displays a setup message.

Final result: passed
