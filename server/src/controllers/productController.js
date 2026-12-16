import * as productService from "../services/productService.js";

function validateProduct(data = {}) {
  const errors = [];

  if (!data.name || typeof data.name !== "string" || !data.name.trim()) {
    errors.push("Product name is required.");
  }

  if (
    data.sku !== undefined &&
    data.sku !== null &&
    typeof data.sku !== "string"
  ) {
    errors.push("SKU must be a string.");
  }

  if (
    data.category !== undefined &&
    data.category !== null &&
    typeof data.category !== "string"
  ) {
    errors.push("Category must be a string.");
  }

  if (
    data.price === undefined ||
    data.price === null ||
    data.price === "" ||
    !Number.isFinite(Number(data.price)) ||
    Number(data.price) < 0
  ) {
    errors.push("A valid non-negative product price is required.");
  }

  if (
    data.stock === undefined ||
    !Number.isInteger(Number(data.stock)) ||
    Number(data.stock) < 0
  ) {
    errors.push("Stock must be a non-negative integer.");
  }

  return errors;
}

function validateId(id) {
  return /^\d+$/.test(id) && Number(id) > 0;
}

// GET /api/products
export async function getProducts(req, res, next) {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10),
    );

    const { search, category } = req.query;

    const result = await productService.getAllProducts({
      search,
      category,
      page,
      limit,
    });

    res.json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/products/:id
export async function getProduct(req, res, next) {
  try {
    if (!validateId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const product = await productService.getProductById(Number(req.params.id));

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    res.json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/products
export async function createProduct(req, res, next) {
  try {
    const body = req.body ?? {};
    const errors = validateProduct(body);

    if (errors.length) {
      return res.status(400).json({
        success: false,
        errors,
      });
    }

    const product = await productService.createProduct({
      ...body,
      name: body.name.trim(),
      price: Number(body.price),
      stock: Number(body.stock),
      sku: body.sku?.trim() || null,
      category: body.category?.trim() || null,
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully.",
      product,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "A product with this SKU already exists.",
      });
    }

    next(error);
  }
}

// PUT /api/products/:id
export async function updateProduct(req, res, next) {
  try {
    if (!validateId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const body = req.body ?? {};
    const errors = validateProduct(body);

    if (errors.length) {
      return res.status(400).json({
        success: false,
        errors,
      });
    }

    const product = await productService.updateProduct(Number(req.params.id), {
      ...body,
      name: body.name.trim(),
      price: Number(body.price),
      stock: Number(body.stock),
      sku: body.sku?.trim() || null,
      category: body.category?.trim() || null,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    res.json({
      success: true,
      message: "Product updated successfully.",
      product,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "A product with this SKU already exists.",
      });
    }

    next(error);
  }
}

// DELETE /api/products/:id
export async function deleteProduct(req, res, next) {
  try {
    if (!validateId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const deleted = await productService.deleteProduct(Number(req.params.id));

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    res.json({
      success: true,
      message: "Product deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
}
