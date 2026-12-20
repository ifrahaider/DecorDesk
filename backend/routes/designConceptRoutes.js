
const express = require("express");
const router = express.Router();

const {
  getDesignConcepts,
  createDesignConcept,
  updateDesignConcept,
  deleteDesignConcept,
} = require("../controllers/designConceptController");

router.get("/", getDesignConcepts);
router.post("/", createDesignConcept);
router.put("/:id", updateDesignConcept);
router.delete("/:id", deleteDesignConcept);

module.exports = router;
