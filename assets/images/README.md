# AA EYEWEAR — Image guide

The files in this folder are **placeholders**. To use your original photos,
**overwrite each file with your photo using exactly the same filename**.
No code changes are needed.

## Exact filenames

| File              | Used for                          | Product tag | Recommended size |
|-------------------|-----------------------------------|-------------|------------------|
| `hero.webp`       | Hero banner (top of the homepage) | —           | 1600 × 1400 px   |
| `noir-01.webp`    | Noir 01 (420 DH)                  | black       | 1000 × 1180 px   |
| `chrome-02.webp`  | Chrome 02 (460 DH)                | metal       | 1000 × 1180 px   |
| `clear-03.webp`   | Clear 03 (390 DH)                 | clear       | 1000 × 1180 px   |
| `noir-04.webp`    | Noir 04 (440 DH)                  | black       | 1000 × 1180 px   |
| `frame-05.webp`   | Frame 05 (420 DH)                 | metal       | 1000 × 1180 px   |
| `studio-06.webp`  | Studio 06 (380 DH)                | clear       | 1000 × 1180 px   |

Filenames are lowercase, use hyphens, and end in `.webp`.
Keep them exactly as written, including the extension.

## Product photos

- **Ratio:** 1 : 1.18 (portrait), for example 1000 × 1180 px. The store grid
  shows photos at this ratio. Photos with another ratio are cropped to fit
  (`object-fit: cover`), so keep the glasses near the centre.
- **Minimum:** 800 × 944 px. Larger than 1000 px wide gives no visible benefit.
- **Format:** WebP, quality about 80.
- **File size:** aim for under 150 KB each, so the page stays fast on mobile data.
- The same file also appears as a small thumbnail in the shopping bag.

## Hero image

- **Recommended:** 1600 × 1400 px (roughly square, slightly portrait).
- It fills the right half of the screen on desktop and the full width at the top
  on mobile, and is cropped to fit. Keep the subject in the **centre** and avoid
  placing important details near the edges.
- **Format:** WebP, **file size** under 300 KB.
- The hero has a dark background, so photos with dark or neutral tones blend best.

## Converting your photos to WebP

If your originals are JPG or PNG, convert them to WebP and save them with the
filenames above. Free options: squoosh.app, or export as WebP from Photoshop,
Canva, or Lightroom.

## Using a different filename or format (advanced)

All image paths are in one place: `js/products.js` (product photos) and
`css/styles.css` (the hero, in the `.hero-img` rule). If you prefer JPG or
different names, edit those paths. Otherwise, just keep the filenames above.
