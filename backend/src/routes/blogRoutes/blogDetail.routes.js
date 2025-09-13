import { Router } from "express";
import {
  createBlogDetailController,
  getAllBlogDetailsController,
  getBlogDetailByHashController,
  updateBlogDetailByHashController,
  deleteBlogDetailByHashController,
} from "../../controllers/blogControllers/blogDetail.controllers.js";
import {
  createBlogDetailValidator,
  deleteBlogDetailByHashValidator,
  updateBlogDetailByHashValidator,
  getBlogDetailByHashValidator,
  getAllBlogDetailsValidator,
} from "../../validation/blogDetail.validation.js";

// Call the router method from express to create the router
const router = Router();

// get all blog route
router.get(
  "/blog-details",
  getAllBlogDetailsValidator,
  getAllBlogDetailsController
);

// get  blog by hash route
router.get(
  "/blog-details/:blog_hash",
  getBlogDetailByHashValidator,
  getBlogDetailByHashController
);

/**
 * POST /api/blog-details
 * Creates a blog_detail + (tags, images, related_posts) in a single transaction.
 */
router.post(
  "/blog-details",
  createBlogDetailValidator,
  createBlogDetailController
);

// update blog route
router.put(
  "/blog-details/:blog_hash",
  updateBlogDetailByHashValidator,
  updateBlogDetailByHashController
);

// delete  blog by hash route
router.delete(
  "/blog-details/:blog_hash",
  deleteBlogDetailByHashValidator,
  deleteBlogDetailByHashController
);

// router
//   .route("/blog-details")
//   .get(getAllBlogDetailsValidator, getAllBlogDetailsController)
//   .post(createBlogDetailValidator, createBlogDetailController);

// router
//   .route("/blog-details/:blog_hash")
//   .get(getBlogDetailByHashValidator, getBlogDetailByHashController)
//   .put(updateBlogDetailByHashValidator, updateBlogDetailByHashController)
//   .delete(deleteBlogDetailByHashValidator, deleteBlogDetailByHashController);
// default export router
export default router;
