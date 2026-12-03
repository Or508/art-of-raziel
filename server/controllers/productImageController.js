const db = require('../config/db');

// Product photos live in the product_images table (see database/schema.sql).
// The admin uploads the raw file bytes with Content-Type image/jpeg, image/png
// or image/webp. We trust the file's own signature, not the header.

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const UPLOAD_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function detectImageType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return 'image/png';
  }
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
    return 'image/webp';
  }
  return null;
}

function parseProductId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// GET /api/products/:id/image (public)
exports.getImage = async (req, res) => {
  const id = parseProductId(req.params.id);
  if (!id) return res.status(404).end();

  try {
    const [rows] = await db.query(
      'SELECT mime_type, data FROM product_images WHERE product_id = ?',
      [id]
    );
    if (rows.length === 0) return res.status(404).end();

    const { mime_type: mimeType, data } = rows[0];
    res.set({
      'Content-Type': mimeType,
      'Content-Length': data.length,
      // image_url carries ?v=<upload time>, so a new upload gets a new URL.
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    });
    return res.send(data);
  } catch (error) {
    console.error('Error reading product image:', error);
    return res.status(500).end();
  }
};

// PUT /api/products/:id/image (admin). Body: the image file itself.
exports.uploadImage = async (req, res) => {
  const id = parseProductId(req.params.id);
  if (!id) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  const buffer = req.body;
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    return res.status(415).json({
      success: false,
      message: 'Send the image file as the request body (JPEG, PNG or WebP).',
    });
  }

  const mimeType = detectImageType(buffer);
  if (!mimeType) {
    return res.status(415).json({
      success: false,
      message: 'Only JPEG, PNG or WebP images are accepted.',
    });
  }

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const [products] = await connection.query(
      'SELECT id FROM products WHERE id = ? FOR UPDATE',
      [id]
    );
    if (products.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await connection.query(
      `INSERT INTO product_images (product_id, mime_type, byte_size, data)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE mime_type = VALUES(mime_type),
         byte_size = VALUES(byte_size), data = VALUES(data),
         updated_at = CURRENT_TIMESTAMP`,
      [id, mimeType, buffer.length, buffer]
    );

    const imageUrl = `/api/products/${id}/image?v=${Date.now()}`;
    await connection.query('UPDATE products SET image_url = ? WHERE id = ?', [imageUrl, id]);

    await connection.commit();
    return res.status(200).json({ success: true, image_url: imageUrl });
  } catch (error) {
    await connection.rollback().catch(() => {});
    console.error('Error saving product image:', error);
    return res.status(500).json({ success: false, message: 'Failed to save the image' });
  } finally {
    connection.release();
  }
};

// DELETE /api/products/:id/image (admin)
exports.deleteImage = async (req, res) => {
  const id = parseProductId(req.params.id);
  if (!id) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  try {
    const [result] = await db.query('UPDATE products SET image_url = NULL WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    await db.query('DELETE FROM product_images WHERE product_id = ?', [id]);
    return res.status(200).json({ success: true, image_url: null });
  } catch (error) {
    console.error('Error deleting product image:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete the image' });
  }
};

exports.MAX_IMAGE_BYTES = MAX_IMAGE_BYTES;
exports.UPLOAD_TYPES = UPLOAD_TYPES;
