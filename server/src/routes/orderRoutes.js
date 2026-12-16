import { Router } from "express";

import {
  getOrders,
  getOrder,
  addOrder,
  changeOrderStatus,
} from "../controllers/orderController.js";

const router = Router();

router.get("/", getOrders);
router.get("/:id", getOrder);
router.post("/", addOrder);
router.patch("/:id/status", changeOrderStatus);

export default router;
