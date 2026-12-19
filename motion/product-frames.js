// Frame each product at load time, once for the still and every frame of the video.
// Coordinates are in an 800-unit wide view of the source in cutouts/ATTRIBUTION.json.
// Clip with even-odd fill so backgrounds do not show through straps and handles.
const FRAMES = {
  // Leave just a few pixels of clear space around the two transparent originals.
  "photo-gaming-headset-avell": [170, 78, 460, 600],
  "photo-monitor-dell": [60, 35, 666, 584],
  "photo-vr-quest-3": [72, 4, 696, 540,
    "M78 337 Q72 245 110 212 L252 107 L319 64 Q333 55 379 73 Q490 5 592 6 L585 15 Q622 19 614 43 Q628 52 626 112 Q624 179 660 166 L663 200 Q747 195 753 208 L764 298 L674 372 Q663 519 482 534 L396 539 Q152 494 119 451 Q76 424 78 337Z " +
    "M242 167 L294 171 Q325 109 373 74 Q334 63 326 66 L271 101 Q297 111 310 168Z " +
    "M426 190 Q451 95 537 44 L594 48 Q613 53 600 95 Q585 177 622 175 L644 175 L639 254 Q577 189 426 190Z"],
  "photo-audio-jbl-boombox3": [16, 51, 760, 382,
    "M24 319 Q20 191 62 167 L91 156 Q97 143 144 129 C319 31 493 25 704 157 Q759 171 762 227 Q776 284 771 339 Q767 386 681 392 L524 424 Q397 431 267 425 L95 395 Q8 375 24 319Z " +
    "M158 152 Q399 44 645 153 Q394 118 158 152Z"],
  "photo-laptop-windows-legion": [230, 30, 462, 451,
    "M313 52 Q313 48 319 48 L494 34 L648 34 Q654 34 654 42 L647 265 L687 469 Q687 475 677 475 L469 471 L239 440 Q233 440 235 433 L310 274Z"],
  "photo-laptop-gaming-victus": [0, 0, 800, 926,
    "M70 12 Q70 3 77 3 L765 10 Q774 9 773 19 L743 454 L743 489 L796 910 Q798 924 786 924 L16 917 Q2 917 6 905 L108 487 L112 451Z"],
  // Only the printed retail packaging. The open computer above it isn't a sealed unit.
  "photo-chromebook-box": [250, 463, 509, 229,
    "M253 600 L694 464 L758 537 L725 572 L389 691 L298 691Z"],
  "photo-wear-pixel-watch": [129, 70, 525, 790,
    "M184 135 Q184 99 244 97 L376 76 L444 129 Q559 163 608 272 Q641 260 646 308 Q650 344 627 345 Q629 464 568 523 Q559 655 534 769 Q528 801 461 823 L348 852 Q316 859 304 843 Q353 704 258 562 C94 457 112 241 198 194 L198 149Z"],
};
export function productFrame(file, image) {
  const frame = FRAMES[file];
  if (!frame) return image;
  const [x, y, width, height, path] = frame;
  const scale = image.naturalWidth / 800;
  const surface = document.createElement("canvas");
  surface.width = Math.ceil(width * scale);
  surface.height = Math.ceil(height * scale);
  const ctx = surface.getContext("2d");
  ctx.scale(scale, scale);
  ctx.translate(-x, -y);
  if (path) ctx.clip(new Path2D(path), "evenodd");
  ctx.drawImage(image, 0, 0, 800, image.naturalHeight / scale);
  return surface;
}
