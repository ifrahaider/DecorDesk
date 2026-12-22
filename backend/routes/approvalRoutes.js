
const express = require("express");
const router = express.Router();

const {
  getApprovals,
  createApproval,
  updateApproval,
  deleteApproval,
} = require("../controllers/approvalController");

router.get("/", getApprovals);
router.post("/", createApproval);
router.put("/:id", updateApproval);
router.delete("/:id", deleteApproval);

module.exports = router;
