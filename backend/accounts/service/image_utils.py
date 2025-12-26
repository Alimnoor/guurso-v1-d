from io import BytesIO
from typing import Tuple
from PIL import Image, UnidentifiedImageError
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.exceptions import ValidationError


ALLOWED_FORMATS = ("JPEG", "JPG", "PNG")
MAX_UPLOAD_BYTES = 1 * 1024 * 1024  # 1 MB
TARGET_BYTES = 100 * 1024  # 100 KB


def process_image_upload(uploaded_file) -> SimpleUploadedFile:
    """Validate and compress/convert uploaded image to WEBP under TARGET_BYTES.

    Returns a SimpleUploadedFile ready to assign to model field.
    Raises ValidationError on invalid input or if cannot compress enough.
    """
    # Check incoming size
    try:
        orig_size = uploaded_file.size
    except Exception:
        orig_size = None

    if orig_size and orig_size > MAX_UPLOAD_BYTES:
        raise ValidationError(f"Uploaded image too large ({orig_size} bytes). Max is {MAX_UPLOAD_BYTES} bytes.")

    # Open with Pillow
    try:
        img = Image.open(uploaded_file)
    except UnidentifiedImageError:
        raise ValidationError("Uploaded file is not a valid image")

    fmt = (img.format or "").upper()
    if fmt not in ALLOWED_FORMATS and fmt != "WEBP":
        raise ValidationError("Unsupported image format. Use JPG or PNG.")

    # Ensure RGB
    if img.mode in ("RGBA", "P"):
        img = img.convert("RGB")

    # Try saving as webp with progressively lower quality / smaller dimensions
    buf = BytesIO()

    # Start with quality 80, then reduce
    quality = 80
    width, height = img.size
    attempt = 0
    last_bytes = None

    while True:
        attempt += 1
        buf.seek(0)
        buf.truncate(0)
        try:
            img.save(buf, format="WEBP", quality=quality, method=6)
        except Exception:
            # fallback to default save
            img.save(buf, format="WEBP", quality=quality)

        data = buf.getvalue()
        size = len(data)
        last_bytes = data
        if size <= TARGET_BYTES:
            break

        # reduce quality first
        if quality > 30:
            quality -= 15
            continue

        # if quality already low, try resizing down by 90%
        new_w = int(width * 0.9)
        new_h = int(height * 0.9)
        if new_w < 100 or new_h < 100:
            # too small to continue
            break
        img = img.resize((new_w, new_h), Image.LANCZOS)
        width, height = img.size
        # reset quality to moderate
        quality = max(30, quality - 10)

        # avoid infinite loop
        if attempt > 10:
            break

    if last_bytes is None:
        raise ValidationError("Failed to process image")

    if len(last_bytes) > TARGET_BYTES:
        # final attempt: accept but warn/error
        raise ValidationError("Could not compress image to under 100KB; try a smaller image.")

    # Build a SimpleUploadedFile with .webp extension
    name = getattr(uploaded_file, 'name', 'image')
    base = name.rsplit('.', 1)[0]
    new_name = f"{base}.webp"
    new_file = SimpleUploadedFile(new_name, last_bytes, content_type='image/webp')
    return new_file
