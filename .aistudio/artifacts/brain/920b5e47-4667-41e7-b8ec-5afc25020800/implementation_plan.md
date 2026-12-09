# Implementation Plan - UI & Layout Refinements

1. **Hero Text Visibility ("The Wards on the Hill" / Headings)**:
   - Enhance the radiant radial veil behind the rotating hero titles (`radial-gradient(ellipse 75% 75% at 50% 45%, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.65) 60%, rgba(255,255,255,0.15) 100%)`) so titles have crystal-clear contrast over the background video.
   - Add subtle text-shadow or backdrop backdrop-blur layer if needed.

2. **Scroll Black Fade-In Animations**:
   - Ensure all major editorial headings and section paragraphs across `KineticSections.tsx` utilize a smooth black fade-in reveal (`initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }}`).

3. **Facebook & TikTok SVG App Logos in Footer**:
   - Replace plain text labels with official SVG brand logos for Facebook and TikTok in the footer.

4. **Bottom-Left WhatsApp & Google Rating Floating Layout**:
   - Move the WhatsApp quick action button to the bottom-left area, stacked or placed right above the Google rating prompt (`GoogleReviewPrompt.tsx`).
   - Use the exact transparent green WhatsApp outline/glyph icon (without the solid green circular block).

5. **Cockroach Assistant Transparent Cutout**:
   - Remove background and borders from the floating cockroach assistant button in `AgrithonChatbot.tsx` so only the transparent cockroach creature appears cleanly on screen.
