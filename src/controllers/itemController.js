import Item from "../models/Item.js";

export async function listItems(req, res, next) {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const search = String(req.query.search || "").trim();
    const filter = search
      ? { $or: [{ name: { $regex: search, $options: "i" } }, { sku: { $regex: search, $options: "i" } }] }
      : {};

    const [items, total] = await Promise.all([
      Item.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Item.countDocuments(filter)
    ]);

    res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    next(error);
  }
}

export async function getItem(req, res, next) {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Item not found." });
    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
}

export async function createItem(req, res, next) {
  try {
    const { name, sku, description, category, quantity, unitPrice } = req.body;
    if (!name || !sku || quantity === undefined || unitPrice === undefined) {
      return res.status(400).json({ success: false, message: "name, sku, quantity, and unitPrice are required." });
    }

    const item = await Item.create({
      name, sku, description, category, quantity, unitPrice, createdBy: req.user.id
    });
    res.status(201).json({ success: true, message: "Item created.", data: item });
  } catch (error) {
    next(error);
  }
}

export async function updateItem(req, res, next) {
  try {
    const allowed = ["name", "sku", "description", "category", "quantity", "unitPrice"];
    const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    if (!Object.keys(updates).length) {
      return res.status(400).json({ success: false, message: "No valid fields supplied." });
    }

    const item = await Item.findByIdAndUpdate(req.params.id, updates, {
      new: true, runValidators: true
    });
    if (!item) return res.status(404).json({ success: false, message: "Item not found." });
    res.json({ success: true, message: "Item updated.", data: item });
  } catch (error) {
    next(error);
  }
}

export async function deleteItem(req, res, next) {
  try {
    const item = await Item.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Item not found." });
    res.json({ success: true, message: "Item deleted." });
  } catch (error) {
    next(error);
  }
}
