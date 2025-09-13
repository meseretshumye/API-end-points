import {
  createBlogDetailService,
  getAllBlogDetailsService,
  getBlogDetailByHashService,
  updateBlogDetailByHashService,
  deleteBlogDetailByHashService,
} from "../../services/blogServices/blogDetail.services.js";
import { generateUniqueHash } from "../../utils/generateUniqueHash.js";

/**
 * @function getA11BlogDetailController
 * @description Controller for creating a blog detail record with related tags, images, and related posts.
 * Matches the 201/4xx/5xx responses defined in your API docs.
 */
export const getAllBlogDetailsController = async (req, res) => {
  try {
    const result = await getAllBlogDetailsService();
    if (result.error) {
      return res.status(404).json({
        success: false,
        error: "404 Not Found",
        message: result.message,
      });
    }
    return res.status(200).json({
      success: true,
      message: result.message,
      data: { blog_details: result.data },
    });
  } catch (error) {
    console.error("Error fetching blogs:", error);
    return res.status(500).json({
      success: false,
      error: "Internal Server Error",
      message: "Something went wrong! Please try again later.",
    });
  }
};
/**
 * @function getSpecificBlogDetailByHashController
 * @description Controller for creating a blog detail record with related tags, images, and related posts.
 * Matches the 201/4xx/5xx responses defined in your API docs.
 */
export const getBlogDetailByHashController = async (req, res) => {
  try {
    const { blog_hash } = req.params;
    const result = await getBlogDetailByHashService(blog_hash);

    if (result.error || !result.data) {
      return res.status(404).json({
        success: false,
        error: "404 Not Found",
        message: result.message,
      });
    }

    return res.status(200).json({
      success: true,
      message: result.message,
      data: { blog_detail: result.data },
    });
  } catch (error) {
    console.error("Error while fetching blog by hash:", error);
    return res.status(500).json({
      success: false,
      error: "Internal Server Error",
      message: "Something went wrong! Please try again later.",
    });
  }
};

/**
 * @function createBlogDetailController
 * @description Controller for creating a blog detail record with related tags, images, and related posts.
 * Matches the 201/4xx/5xx responses defined in your API docs.
 */
export const createBlogDetailController = async (req, res) => {
  try {
    // request body data
    const blogDetailData = req.body;
    // Generate a unique hash for the blog detail
    const hash = generateUniqueHash();

    // Add the generated hash to blogDetailData
    blogDetailData.hash = hash;

    const newBlogDetail = await createBlogDetailService(blogDetailData);
    // Check if the blog detail was created successfully
    if (!newBlogDetail) {
      return res.status(404).json({
        success: false,
        error: "404 Not Found",
        message: "Blog not found for provided blogId.",
      });
    }
    // Successful creation response
    return res.status(201).json({
      success: "true",
      message: "Blog detail created successfully.",
      data: { blog_detail: newBlogDetail },
    });
  } catch (error) {
    // Custom error handling based on error message
    if (
      error.message === "A blog detail with these details already exists." ||
      error.message === "Failed to insert blog_detail." ||
      error.message === "One or more tag_id values do not exist." ||
      error.message === "One or more related blog_id values do not exist."
    ) {
      return res.status(400).json({
        success: false,
        error: "Bad Request",
        message: error.message,
      });
    }
    // Fallback for unexpected errors
    console.error("Error while creating blog detail:", error);
    return res.status(500).json({
      success: false,
      error: "Internal Server Error",
      message: "Something went wrong! Please try again later.",
    });
  }
};

/**
 * @function updateBlogDetailByHashController
 * @description Controller for creating a blog detail record with related tags, images, and related posts.
 * Matches the 201/4xx/5xx responses defined in your API docs.
 */
export const updateBlogDetailByHashController = async (req, res) => {
  try {
    const { blog_hash } = req.params;
    const updates = req.body;

    const result = await updateBlogDetailByHashService(blog_hash, updates);

    if (!result) {
      return res.status(404).json({
        success: false,
        error: "404 Not Found",
        message: "The Blog Detail you are looking for was not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Blog Detail updated successfully.",
      data: { blog_detail: result },
    });
  } catch (error) {
    console.error("Error while updating blog:", error);
    return res.status(500).json({
      success: false,
      error: "Internal Server Error",
      message: "Something went wrong! Please try again later.",
    });
  }
};

/**
 * @function deleteBlogByHashController
 * @description Controller for creating a blog detail record with related tags, images, and related posts.
 * Matches the 201/4xx/5xx responses defined in your API docs.
 */
export const deleteBlogDetailByHashController = async (req, res) => {
  try {
    const { blog_hash } = req.params;
    const result = await deleteBlogDetailByHashService(blog_hash);

    if (!result) {
      return res.status(404).json({
        success: false,
        error: "404 Not Found",
        message: "The Blog Detail you are looking for delete was not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Blog detail deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting blog detail:", error);
    return res.status(500).json({
      success: false,
      error: "Internal Server Error",
      message: "Something went wrong! Please try again later.",
    });
  }
};
