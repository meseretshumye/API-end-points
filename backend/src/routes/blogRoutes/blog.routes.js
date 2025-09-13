import { Router } from "express";
import {
  createBlogController,
  deleteBlogByIdController,
  getAllBlogsController,
  getBlogByIdController,
  updateBlogByIdController,
} from "../../controllers/blogControllers/blog.controllers.js";
import {
  blogIdValidator,
  createBlogValidator,
  updateBlogValidator,
} from "../../validation/blog.validation.js";

// Call the router method from express to create the router
const router = Router();

// get all blog route
router.get("/blogs", getAllBlogsController);
// get  blog by Id route
router.get("/blogs/:blog_id", blogIdValidator, getBlogByIdController);
// Create a new blog route
router.post("/blogs", createBlogValidator, createBlogController);

// update blog route
router.patch("/blogs/:blog_id", updateBlogValidator, updateBlogByIdController);

// delete  blog by Id route
router.delete("/blogs/:blog_id", blogIdValidator, deleteBlogByIdController);

// default export router
export default router;
