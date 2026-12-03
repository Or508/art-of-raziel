const db = require('../config/db');

const Product = {
    // שליפת כל הקמעות והמזוזות שהכנסנו ל-SQL
    getAll: async () => {
        try {
            const [rows] = await db.query('SELECT * FROM products WHERE is_active = TRUE');
            return rows;
        } catch (error) {
            console.error('Database Error:', error);
            throw error;
        }
    },

    // Update stock by delta (positive or negative)
    updateStockByDelta: async (id, delta) => {
        try {
            const [result] = await db.query(
                'UPDATE products SET stock = GREATEST(stock + ?, 0) WHERE id = ?',
                [delta, id]
            );
            return result;
        } catch (error) {
            console.error('Database Error (updateStockByDelta):', error);
            throw error;
        }
    },

    // Every product, hidden ones included, for the admin.
    getAllForAdmin: async () => {
        const [rows] = await db.query('SELECT * FROM products ORDER BY id');
        return rows;
    },

    // values come from utils/productFields.js (already validated, column names).
    create: async (values) => {
        const row = {
            title_en: null,
            description: null,
            description_en: null,
            stock: 0,
            allow_preorder: 0,
            is_active: 1,
            ...values,
        };
        const [result] = await db.query(
            `INSERT INTO products
               (title, title_en, description, description_en, category, price, price_usd, stock, allow_preorder, is_active)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [row.title, row.title_en, row.description, row.description_en, row.category,
             row.price, row.price_usd, row.stock, row.allow_preorder, row.is_active]
        );
        return result.insertId;
    },

    getById: async (id) => {
        const [rows] = await db.query('SELECT * FROM products WHERE id = ?', [id]);
        return rows[0] || null;
    },

    // values come from utils/productFields.js (already validated, column names).
    update: async (id, values) => {
        const columns = Object.keys(values);
        if (columns.length === 0) {
            return { affectedRows: 0 };
        }
        const setClauses = columns.map((column) => `${column} = ?`);
        const [result] = await db.query(
            `UPDATE products SET ${setClauses.join(', ')} WHERE id = ?`,
            [...columns.map((column) => values[column]), id]
        );
        return result;
    }
};

module.exports = Product;