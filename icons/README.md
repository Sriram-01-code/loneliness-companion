# PWA Icons

This directory contains the icons for the Loneliness Companion Progressive Web App.

## Required Icons

The following icon sizes are required for PWA functionality:

- **icon-72x72.png** - 72x72 pixels
- **icon-96x96.png** - 96x96 pixels  
- **icon-128x128.png** - 128x128 pixels
- **icon-144x144.png** - 144x144 pixels
- **icon-152x152.png** - 152x152 pixels
- **icon-192x192.png** - 192x192 pixels (Primary icon)
- **icon-384x384.png** - 384x384 pixels
- **icon-512x512.png** - 512x512 pixels

## Additional Icons

- **badge-72x72.png** - 72x72 pixels (Notification badge)
- **mood-96x96.png** - 96x96 pixels (Mood shortcut)
- **activities-96x96.png** - 96x96 pixels (Activities shortcut)
- **support-96x96.png** - 96x96 pixels (Support shortcut)

## Icon Design Guidelines

- **Primary Color**: #6366f1 (Indigo)
- **Style**: Modern, clean, and friendly
- **Theme**: Mental health, connection, support
- **Symbol**: Heart, hands, or similar supportive imagery
- **Background**: Transparent or white
- **Format**: PNG with transparency

## Generating Icons

You can generate these icons using:
1. **Figma/Penpot**: Design at 512x512 and export at multiple sizes
2. **Online generators**: PWA Icon Generator, Favicon.io
3. **Command line tools**: ImageMagick, Sharp (Node.js)

### Example using ImageMagick

```bash
# Convert SVG to multiple PNG sizes
for size in 72 96 128 144 152 192 384 512; do
  convert icon.svg -resize ${size}x${size} icon-${size}x${size}.png
done
```

## Icon Sources

- Create custom icons using design tools
- Use free icon libraries (Flaticon, Icons8)
- Hire a designer for professional icons
- Use AI image generators (DALL-E, Midjourney)

## Testing

Test icons on different devices and browsers:
- Chrome DevTools (Application > Manifest)
- Real devices (iOS Safari, Android Chrome)
- Different screen densities (1x, 2x, 3x)

## Notes

- Icons should be square and properly centered
- Ensure good contrast and readability at small sizes
- Test on both light and dark backgrounds
- Consider accessibility and color blindness
