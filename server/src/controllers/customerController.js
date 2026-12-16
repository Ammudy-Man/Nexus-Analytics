import * as customerService from "../services/customerService.js";

const validStatuses = ["active", "inactive"];

function validateCustomer(data = {}) {
  const errors = [];

  if (!data.name || typeof data.name !== "string" || !data.name.trim()) {
    errors.push("Customer name is required.");
  }

  if (
    data.email &&
    (typeof data.email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
  ) {
    errors.push("Please provide a valid email address.");
  }

  if (data.status && !["active", "inactive"].includes(data.status)) {
    errors.push("Status must be active or inactive.");
  }

  return errors;
}

export async function getCustomers(req, res, next) {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10),
    );

    const { search, status } = req.query;

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer status.",
      });
    }

    const result = await customerService.getAllCustomers({
      search,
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

export async function getCustomer(req, res, next) {
  try {
    const customer = await customerService.getCustomerById(req.params.id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    res.json({ success: true, customer });
  } catch (error) {
    next(error);
  }
}

export async function createCustomer(req, res, next) {
  try {
    const body = req.body ?? {};
    const errors = validateCustomer(body);

    if (errors.length) {
      return res.status(400).json({
        success: false,
        errors,
      });
    }

    const customer = await customerService.createCustomer({
      ...body,
      name: body.name.trim(),
    });

    res.status(201).json({
      success: true,
      message: "Customer created successfully.",
      customer,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateCustomer(req, res, next) {
  try {
    const errors = validateCustomer(req.body);

    if (errors.length) {
      return res.status(400).json({
        success: false,
        errors,
      });
    }

    const customer = await customerService.updateCustomer(req.params.id, {
      ...req.body,
      name: req.body.name.trim(),
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    res.json({
      success: true,
      message: "Customer updated successfully.",
      customer,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteCustomer(req, res, next) {
  try {
    const deleted = await customerService.deleteCustomer(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    res.json({
      success: true,
      message: "Customer deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
}
