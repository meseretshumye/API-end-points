import { body, param, validationResult } from "express-validator";

/**
 * @function handleValidationErrors
 * @description Common middleware to return validation errors in a unified format.
 */

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map((err) => err.msg);
    return res.status(400).json({
      success: false,
      error: "Bad Request",
      message: errorMessages.join(". "),
    });
  }
  next();
};

/**
 * @function getAllBlogsValidator
 * @description No payload validation needed for fetching all blogs,
 * but you could later extend this for pagination/query filters.
 */
export const getAllBlogDetailsValidator = [
  // currently no body/params to validate
  handleValidationErrors,
];

/**
 * @function getBlogByHashValidator
 * @description Validate blog_hash parameter for fetching a blog.
 */
export const getBlogDetailByHashValidator = [
  param("blog_hash")
    .notEmpty()
    .withMessage("Blog hash is required.")
    .isLength({ min: 16, max: 16 })
    .withMessage("Blog hash must be exactly 16 characters long."),
  handleValidationErrors,
];

/**
 * @constant createBlogDetailValidator
 * @description Middleware array for validating the provided blog detail creation payload.
 */
export const createBlogDetailValidator = [
  // Validate blog_id
  body("blog_id")
    .notEmpty()
    .withMessage("Blog ID is required.")
    .isInt({ min: 1 })
    .withMessage("Blog ID must be a positive integer.")
    .toInt(),
  // Validate detail_description
  body("detail_description")
    .notEmpty()
    .withMessage("Detail description is required.")
    .isString()
    .withMessage("Detail description must be a string."),

  // Validate blog_main_highlight
  body("blog_main_highlight")
    .notEmpty()
    .withMessage("Blog main highlight is required.")
    .isString()
    .withMessage("Blog main highlight must be a string."),

  // Validate blog_post_wrap_up
  body("blog_post_wrap_up")
    .notEmpty()
    .withMessage("Blog post wrap-up is required.")
    .isString()
    .withMessage("Blog post wrap-up must be a string."),

  // Validate tags array
  body("tags")
    .isArray({ min: 1 })
    .withMessage("Tags must be a non-empty array."),
  body("tags.*.tag_id")
    .isInt({ min: 1 })
    .withMessage("Each tag_id must be a positive integer.")
    .toInt(),

  // Validate images array
  body("images")
    .isArray({ min: 1 })
    .withMessage("Images must be a non-empty array."),
  body("images.*.blog_img_url")
    .notEmpty()
    .withMessage("Image URL cannot be empty.")
    .isURL()
    .withMessage("Each blog_img_url must be a valid URL."),

  // Validate optional related_blog_post array
  body("related_blog_post")
    .optional() // This makes the entire field optional
    .isArray()
    .withMessage("Related blog posts must be an array."),
  body("related_blog_post.*.blog_id")
    .isInt({ min: 1 })
    .withMessage("Each related blog_id must be a positive integer.")
    .toInt(),

  // Middleware to handle validation errors
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const errorMessages = errors.array().map((err) => err.msg);
      return res.status(400).json({
        success: false,
        error: "Bad Request",
        message: errorMessages.join(". "),
      });
    }
    next();
  },
];

/**
 * @function updateBlogByHashValidator
 * @description Validate blog_hash parameter and body for updating a blog.
 */
export const updateBlogDetailByHashValidator = [
  param("blog_hash")
    .notEmpty()
    .withMessage("Blog hash is required.")
    .isLength({ min: 16, max: 16 })
    .withMessage("Blog hash must be exactly 16 characters long."),

  body("blog_title")
    .optional()
    .isString()
    .withMessage("Blog title must be a string."),

  body("detail_description")
    .optional()
    .isString()
    .withMessage("Detail description must be a string."),

  body("blog_main_highlight")
    .optional()
    .isString()
    .withMessage("Blog main highlight must be a string."),

  body("blog_post_wrap_up")
    .optional()
    .isString()
    .withMessage("Blog post wrap-up must be a string."),

  handleValidationErrors,
];

/**
 * @function deleteBlogByHashValidator
 * @description Validate blog_hash parameter for deleting a blog.
 */
export const deleteBlogDetailByHashValidator = [
  param("blog_hash")
    .notEmpty()
    .withMessage("Blog hash is required.")
    .isLength({ min: 16, max: 16 })
    .withMessage("Blog hash must be exactly 16 characters long."),
  handleValidationErrors,
];
