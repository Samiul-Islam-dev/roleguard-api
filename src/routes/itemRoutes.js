import { Router } from "express";
import {
  listItems, getItem, createItem, updateItem, deleteItem
} from "../controllers/itemController.js";
import { protect } from "../middleware/auth.js";
import { allowRoles } from "../middleware/role.js";

const router = Router();

router.use(protect);
router.get("/", listItems);
router.get("/:id", getItem);
router.post("/", allowRoles("admin", "manager"), createItem);
router.patch("/:id", allowRoles("admin", "manager"), updateItem);
router.delete("/:id", allowRoles("admin"), deleteItem);

export default router;
