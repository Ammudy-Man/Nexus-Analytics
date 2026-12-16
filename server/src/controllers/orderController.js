import {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
} from "../services/orderService.js";

const validStatuses = ["pending", "processing", "completed", "cancelled"];

function validateId(id) {
  return /^\d+$/.test(id) && Number(id) > 0;
}

export async function getOrders(req, res, next) {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 10);

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters.",
      });
    }

    const status = req.query.status || "";

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    const result = await getAllOrders({
      search: req.query.search || "",
      status,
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

export async function getOrder(req, res, next) {
  try {
    if (!validateId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await getOrderById(Number(req.params.id));

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    res.json({
      success: true,
      order,
    });
  } catch (error) {
    next(error);
  }
}

export async function addOrder(req, res, next) {
  try {
    const { customerId, items, taxRate = 0 } = req.body || {};

    if (!Number.isInteger(customerId) || customerId <= 0) {
      return res.status(400).json({
        success: false,
        message: "A valid customer ID is required.",
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one order item is required.",
      });
    }

    if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100) {
      return res.status(400).json({
        success: false,
        message: "Tax rate must be between 0 and 100.",
      });
    }

    for (const item of items) {
      if (
        !Number.isInteger(item.productId) ||
        item.productId <= 0 ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Each item requires a valid product ID and positive integer quantity.",
        });
      }
    }

    const order = await createOrder({
      customerId,
      items,
      taxRate,
    });

    res.status(201).json({
      success: true,
      message: "Order created successfully.",
      order,
    });
  } catch (error) {
    if (
      error.message === "Customer not found." ||
      error.message.includes("not found") ||
      error.message.includes("Insufficient stock")
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
}

export async function changeOrderStatus(req, res, next) {
  try {
    if (!validateId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const { status } = req.body || {};

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    const order = await updateOrderStatus(Number(req.params.id), status);

    res.json({
      success: true,
      message: "Order status updated successfully.",
      order,
    });
  } catch (error) {
    if (error.message.includes("Order not found")) {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    if (error.message.includes("Cannot change order status")) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
}
