// Import the useTransaction/query wrapper
import connection from "../../config/db.config.js";
/**
 * Get all blogs with user, category, and tag info
 */
export const getAllBlogDetailsService = async () => {
  try {
    const rows = await connection.query(
      `SELECT 
          bd.id AS blog_detail_id, bd.hash, bd.detail_description, bd.blog_main_highlight, bd.blog_post_wrap_up,
          bd.created_at, bd.updated_at,
          b.blog_id, b.blog_img, b.blog_title, b.blog_description,
          u.id AS user_id, u.email, u.display_name
       FROM blog_detail bd
       JOIN blog b ON bd.blog_id = b.blog_id
       JOIN user u ON b.user_id = u.id
       WHERE bd.deleted_at IS NULL
       ORDER BY bd.created_at DESC`
    );

    if (!rows || rows.length === 0) {
      return {
        success: true,
        error: null,
        message: "No blog details found",
        data: [],
      };
    }

    const blogDetails = [];

    for (const row of rows) {
      const tagRows = await connection.query(
        `SELECT t.id AS tag_id, t.name
         FROM blog_detail_tag bdt
         JOIN tag t ON t.id = bdt.tag_id
         WHERE bdt.blog_detail_id = ? AND bdt.deleted_at IS NULL`,
        [row.blog_detail_id]
      );

      const imgRows = await connection.query(
        `SELECT blog_img_url
         FROM blog_detail_img
         WHERE blog_detail_id = ? AND deleted_at IS NULL`,
        [row.blog_detail_id]
      );

      const relRows = await connection.query(
        `SELECT rbp.blog_id, b.blog_title
         FROM related_blog_post rbp
         JOIN blog b ON b.blog_id = rbp.blog_id
         WHERE rbp.blog_detail_id = ? AND rbp.deleted_at IS NULL`,
        [row.blog_detail_id]
      );

      blogDetails.push({
        id: row.blog_detail_id,
        blog: {
          blog_id: row.blog_id,
          blog_img: row.blog_img,
          blog_title: row.blog_title,
          blog_description: row.blog_description,
        },
        hash: row.hash,
        detail_description: row.detail_description,
        blog_main_highlight: row.blog_main_highlight,
        blog_post_wrap_up: row.blog_post_wrap_up,
        user: {
          user_id: row.user_id,
          email: row.email,
          display_name: row.display_name,
        },
        tags: tagRows.map((t) => ({ tag_id: t.tag_id, name: t.name })),
        images: imgRows.map((i) => ({ blog_img_url: i.blog_img_url })),
        related_blog_posts: relRows.map((r) => ({
          blog_id: r.blog_id,
          blog_title: r.blog_title,
        })),
        created_at: row.created_at,
        updated_at: row.updated_at,
      });
    }

    return {
      success: true,
      error: null,
      message: "Blog details retrieved successfully",
      data: blogDetails,
    };
  } catch (error) {
    console.error("connection error:", error);
    return {
      success: false,
      error: "DatabaseError",
      message: error.message,
      data: [],
    };
  }
};

/**
 * Get blog detail by hash
 */
export const getBlogDetailByHashService = async (blog_hash) => {
  try {
    const rows = await connection.query(
      `SELECT 
          bd.id AS blog_detail_id, bd.hash, bd.detail_description, bd.blog_main_highlight, bd.blog_post_wrap_up,
          bd.created_at, bd.updated_at,
          b.blog_id, b.blog_img, b.blog_title, b.blog_description,
          u.id AS user_id, u.email, u.display_name
       FROM blog_detail bd
       JOIN blog b ON bd.blog_id = b.blog_id
       JOIN user u ON b.user_id = u.id
       WHERE bd.hash = ? AND bd.deleted_at IS NULL
       LIMIT 1`,
      [blog_hash]
    );

    if (rows.length === 0) {
      return {
        success: false,
        error: "NotFound",
        message: "The blog detail you are looking for was not found.",
        data: null,
      };
    }

    const row = rows[0];

    const tagRows = await connection.query(
      `SELECT t.id AS tag_id, t.name
       FROM blog_detail_tag bdt
       JOIN tag t ON t.id = bdt.tag_id
       WHERE bdt.blog_detail_id = ? AND bdt.deleted_at IS NULL`,
      [row.blog_detail_id]
    );

    const imgRows = await connection.query(
      `SELECT blog_img_url
       FROM blog_detail_img
       WHERE blog_detail_id = ? AND deleted_at IS NULL`,
      [row.blog_detail_id]
    );

    const relRows = await connection.query(
      `SELECT rbp.blog_id, b.blog_title
       FROM related_blog_post rbp
       JOIN blog b ON b.blog_id = rbp.blog_id
       WHERE rbp.blog_detail_id = ? AND rbp.deleted_at IS NULL`,
      [row.blog_detail_id]
    );

    return {
      success: true,
      error: null,
      message: "Blog detail retrieved successfully",
      data: {
        id: row.blog_detail_id,
        blog: {
          blog_id: row.blog_id,
          blog_img: row.blog_img,
          blog_title: row.blog_title,
          blog_description: row.blog_description,
        },
        hash: row.hash,
        detail_description: row.detail_description,
        blog_main_highlight: row.blog_main_highlight,
        blog_post_wrap_up: row.blog_post_wrap_up,
        user: {
          user_id: row.user_id,
          email: row.email,
          display_name: row.display_name,
        },
        tags: tagRows.map((t) => ({ tag_id: t.tag_id, name: t.name })),
        images: imgRows.map((i) => ({ blog_img_url: i.blog_img_url })),
        related_blog_posts: relRows.map((r) => ({
          blog_id: r.blog_id,
          blog_title: r.blog_title,
        })),
        created_at: row.created_at,
        updated_at: row.updated_at,
      },
    };
  } catch (error) {
    console.error("connection error:", error);
    return {
      success: false,
      error: "DatabaseError",
      message: error.message,
      data: null,
    };
  }
};

/**
 * @function isNonEmptyArray
 * @description Helper that checks if a value is an array with at least one item.
 * @param {any} arr
 * @returns {boolean}
 */
export const isNonEmptyArray = (arr) => Array.isArray(arr) && arr.length > 0;

/**
 * @function getParentBlogWithAuthor
 * @description Load the parent blog and its author info inside an active transaction connection.
 * @param {import('mysql2/promise').PoolConnection} txConnection
 * @param {number} blogId
 * @returns {Promise<Object|null>}
 */
const getParentBlogWithAuthor = async (blogId) => {
  try {
    const rows = await connection.query(
      `SELECT
             b.blog_id, b.user_id, b.blog_img, b.blog_title, b.blog_description,
             u.email, u.display_name
           FROM blog b
           JOIN user u ON u.id = b.user_id
           WHERE b.blog_id = ?
           LIMIT 1`,
      [blogId]
    );
    return rows.length > 0 ? rows[0] : null;
  } catch (error) {
    console.error("Error fetching parent blog with author:", error);
    throw error;
  }
};

/**
 * @function tagExists
 * @description Check if a tag exists inside an active transaction connection.
 * @param {import('mysql2/promise').PoolConnection} txConnection
 * @param {number} tagId
 * @returns {Promise<boolean>}
 */
const tagExists = async (tagId) => {
  try {
    const rows = await connection.query(
      `SELECT id FROM tag WHERE id = ? LIMIT 1`,
      [tagId]
    );
    return rows.length > 0;
  } catch (error) {
    console.error("Error checking tag existence:", error);
    throw error;
  }
};

/**
 * @function blogExists
 * @description Check if a blog exists inside an active transaction connection.
 * @param {import('mysql2/promise').PoolConnection} txConnection
 * @param {number} blogId
 * @returns {Promise<boolean>}
 */
const blogExists = async (blogId) => {
  try {
    const rows = await connection.query(
      `SELECT blog_id FROM blog WHERE blog_id = ? LIMIT 1`,
      [blogId]
    );
    return rows.length > 0;
  } catch (error) {
    console.error("Error checking blog existence:", error);
    throw error;
  }
};

/**
 * @typedef {Object} BlogDetailCreateInput
 * @property {number} blog_id
 * @property {string} hash
 * @property {string} detail_description
 * @property {string} blog_main_highlight
 * @property {string} blog_post_wrap_up
 * @property {{ tag_id: number }[]} [tags]
 * @property {{ blog_img_url: string }[]} [images]
 * @property {{ blog_id: number }[]} [related_blog_post]
 */

/**
 * @function createBlogDetailService
 * @description Creates a blog_detail and its associations within a single transaction.
 *              Uses simple, readable for…of loops and small existence helpers.
 * @param {BlogDetailCreateInput} blogDetailData
 * @returns {Promise<Object>} Blog detail payload matching your API docs
 * @throws {Error} Plain Error so controller can map to HTTP status codes
 */
export const createBlogDetailService = async (blogDetailData) => {
  const {
    blog_id,
    hash,
    detail_description,
    blog_main_highlight,
    blog_post_wrap_up,
    tags = [],
    images = [],
    related_blog_post = [],
  } = blogDetailData;

  try {
    const result = await connection.useTransaction(async (txConnection) => {
      // 0) Optional soft pre-check for duplicate hash (unique index will also protect)
      const [dup] = await txConnection.execute(
        `SELECT id FROM blog_detail WHERE hash = ? AND deleted_at IS NULL LIMIT 1`,
        [hash]
      );
      if (dup.length > 0) {
        throw new Error("A blog detail with these details already exists.");
      }

      // 1) Verify parent blog + author
      const parentBlog = await getParentBlogWithAuthor(blog_id);
      if (!parentBlog) {
        return null; // controller-friendly: 404 Not Found");
      }

      // 2) Insert blog_detail
      const [bdRes] = await txConnection.execute(
        `INSERT INTO blog_detail
           (blog_id, hash, blog_title, detail_description, blog_main_highlight, blog_post_wrap_up)
         VALUES (?, ?, ?, ?, ?,?)`,
        [
          blog_id,
          hash,
          parentBlog.blog_title,
          detail_description,
          blog_main_highlight,
          blog_post_wrap_up,
        ]
      );
      if (bdRes.affectedRows !== 1) {
        throw new Error("Failed to insert blog_detail.");
      }
      const blogDetailId = bdRes.insertId;

      // 3) Insert tags (validate each one)
      if (isNonEmptyArray(tags)) {
        for (const tag of tags) {
          const tagId = Number(tag?.tag_id);
          if (!tagId) continue;

          const isTagIdExist = await tagExists(tagId);
          if (!isTagIdExist) {
            throw new Error("One or more tag_id values do not exist.");
          }

          // IGNORE makes the operation idempotent on retries
          await txConnection.execute(
            `INSERT IGNORE INTO blog_detail_tag (blog_detail_id, tag_id) VALUES (?, ?)`,
            [blogDetailId, tagId]
          );
        }
      }

      // 4) Insert images
      if (isNonEmptyArray(images)) {
        for (const img of images) {
          const url = img?.blog_img_url?.toString();
          if (!url) continue;

          await txConnection.execute(
            `INSERT IGNORE INTO blog_detail_img (blog_detail_id, blog_img_url) VALUES (?, ?)`,
            [blogDetailId, url]
          );
        }
      }

      // 5) Insert related posts (validate each blog exists)
      if (isNonEmptyArray(related_blog_post)) {
        for (const rel of related_blog_post) {
          const relBlogId = Number(rel?.blog_id);
          if (!relBlogId) continue;

          const relPostId = await blogExists(relBlogId);
          if (!relPostId) {
            throw new Error("One or more related blog_id values do not exist.");
          }

          await txConnection.execute(
            `INSERT IGNORE INTO related_blog_post (blog_id, blog_detail_id) VALUES (?, ?)`,
            [relBlogId, blogDetailId]
          );
        }
      }

      // 6) Read back created detail + associations for response
      const [[bd]] = await txConnection.execute(
        `SELECT id, blog_id, hash, detail_description, blog_main_highlight, blog_post_wrap_up, created_at, updated_at
         FROM blog_detail WHERE id = ?`,
        [blogDetailId]
      );
      console.log("bd", bd);

      const [tagRows] = await txConnection.execute(
        `SELECT t.id AS tag_id, t.name
         FROM tag t
         JOIN blog_detail_tag bdt ON bdt.tag_id = t.id
         WHERE bdt.blog_detail_id = ?
         ORDER BY t.name ASC`,
        [blogDetailId]
      );

      const [imgRows] = await txConnection.execute(
        `SELECT blog_img_url
         FROM blog_detail_img
         WHERE blog_detail_id = ?
         ORDER BY id ASC`,
        [blogDetailId]
      );

      const [relRows] = await txConnection.execute(
        `SELECT rbp.blog_id, b.blog_title
         FROM related_blog_post rbp
         JOIN blog b ON b.blog_id = rbp.blog_id
         WHERE rbp.blog_detail_id = ?
         ORDER BY rbp.id ASC`,
        [blogDetailId]
      );

      // 7) Compose response (exactly as your docs)
      return {
        id: bd.id,
        blog: {
          blog_id: parentBlog.blog_id,
          blog_img: parentBlog.blog_img,
          blog_title: parentBlog.blog_title,
          blog_description: parentBlog.blog_description,
        },
        hash: bd.hash,
        detail_description: bd.detail_description,
        blog_main_highlight: bd.blog_main_highlight,
        blog_post_wrap_up: bd.blog_post_wrap_up,
        user: {
          user_id: parentBlog.user_id,
          email: parentBlog.email,
          display_name: parentBlog.display_name,
        },
        tags: tagRows.map((tag) => ({ tag_id: tag.tag_id, name: tag.name })),
        images: imgRows.map((img) => ({ blog_img_url: img.blog_img_url })),
        related_blog_post: relRows.map((relatedPost) => ({
          blog_id: relatedPost.blog_id,
          blog_title: relatedPost.blog_title,
        })),
        created_at: bd.created_at,
        updated_at: bd.updated_at,
      };
    });

    return result;
  } catch (error) {
    console.error("Error creating blog detail:", error);
    throw error;
  }
};

/**
 * Update a specific blog detail by its hash
 * @param {string} blog_hash
 * @param {object} updates
 */
export const updateBlogDetailByHashService = async (blog_hash, updates) => {
  try {
    if (!blog_hash || typeof blog_hash !== "string") {
      return {
        success: false,
        error: "Bad Request",
        message: "Provided parameter is invalid.",
      };
    }

    const {
      blog_id,
      detail_description,
      blog_main_highlight,
      blog_post_wrap_up,
      tags = [],
      images = [],
      related_blog_post = [],
    } = updates;

    const result = await connection.useTransaction(async (txConnection) => {
      // 1) Find existing blog_detail
      const [[existing]] = await txConnection.execute(
        `SELECT * FROM blog_detail WHERE hash = ? AND deleted_at IS NULL LIMIT 1`,
        [blog_hash]
      );
      if (!existing) {
        return null; // Controller can return 404
      }
      const blogDetailId = existing.id;

      // 2) Optionally verify parent blog (if blog_id is provided)
      let parentBlog = null;
      if (blog_id) {
        parentBlog = await getParentBlogWithAuthor(blog_id);
        if (!parentBlog) {
          throw new Error("Parent blog not found for provided blog_id.");
        }
      } else {
        parentBlog = await getParentBlogWithAuthor(existing.blog_id);
      }

      // 3) Update main blog_detail
      await txConnection.execute(
        `UPDATE blog_detail 
         SET detail_description = IFNULL(?, detail_description),
             blog_main_highlight = IFNULL(?, blog_main_highlight),
             blog_post_wrap_up = IFNULL(?, blog_post_wrap_up),
             updated_at = NOW()
         WHERE id = ?`,
        [
          detail_description,
          blog_main_highlight,
          blog_post_wrap_up,
          blogDetailId,
        ]
      );

      // 4) Refresh tags
      await txConnection.execute(
        `DELETE FROM blog_detail_tag WHERE blog_detail_id = ?`,
        [blogDetailId]
      );
      if (isNonEmptyArray(tags)) {
        for (const tag of tags) {
          const tagId = Number(tag?.tag_id);
          if (!tagId) continue;

          const isTagExist = await tagExists(tagId);
          if (!isTagExist) {
            throw new Error("One or more tag_id values do not exist.");
          }

          await txConnection.execute(
            `INSERT IGNORE INTO blog_detail_tag (blog_detail_id, tag_id) VALUES (?, ?)`,
            [blogDetailId, tagId]
          );
        }
      }

      // 5) Refresh images
      await txConnection.execute(
        `DELETE FROM blog_detail_img WHERE blog_detail_id = ?`,
        [blogDetailId]
      );
      if (isNonEmptyArray(images)) {
        for (const img of images) {
          const url = img?.blog_img_url?.toString();
          if (!url) continue;

          await txConnection.execute(
            `INSERT IGNORE INTO blog_detail_img (blog_detail_id, blog_img_url) VALUES (?, ?)`,
            [blogDetailId, url]
          );
        }
      }

      // 6) Refresh related posts
      await txConnection.execute(
        `DELETE FROM related_blog_post WHERE blog_detail_id = ?`,
        [blogDetailId]
      );
      if (isNonEmptyArray(related_blog_post)) {
        for (const rel of related_blog_post) {
          const relBlogId = Number(rel?.blog_id);
          if (!relBlogId) continue;

          const isRelBlogExist = await blogExists(relBlogId);
          if (!isRelBlogExist) {
            throw new Error("One or more related blog_id values do not exist.");
          }

          await txConnection.execute(
            `INSERT IGNORE INTO related_blog_post (blog_id, blog_detail_id) VALUES (?, ?)`,
            [relBlogId, blogDetailId]
          );
        }
      }

      // 7) Read back updated detail
      const [[bd]] = await txConnection.execute(
        `SELECT id, blog_id, hash, detail_description, blog_main_highlight, blog_post_wrap_up, created_at, updated_at
         FROM blog_detail WHERE id = ?`,
        [blogDetailId]
      );

      const [tagRows] = await txConnection.execute(
        `SELECT t.id AS tag_id, t.name
         FROM tag t
         JOIN blog_detail_tag bdt ON bdt.tag_id = t.id
         WHERE bdt.blog_detail_id = ?
         ORDER BY t.name ASC`,
        [blogDetailId]
      );

      const [imgRows] = await txConnection.execute(
        `SELECT blog_img_url
         FROM blog_detail_img
         WHERE blog_detail_id = ?
         ORDER BY id ASC`,
        [blogDetailId]
      );

      const [relRows] = await txConnection.execute(
        `SELECT rbp.blog_id, b.blog_title
         FROM related_blog_post rbp
         JOIN blog b ON b.blog_id = rbp.blog_id
         WHERE rbp.blog_detail_id = ?
         ORDER BY rbp.id ASC`,
        [blogDetailId]
      );

      // 8) Return same shape as create
      return {
        id: bd.id,
        blog: {
          blog_id: parentBlog.blog_id,
          blog_img: parentBlog.blog_img,
          blog_title: parentBlog.blog_title,
          blog_description: parentBlog.blog_description,
        },
        hash: bd.hash,
        detail_description: bd.detail_description,
        blog_main_highlight: bd.blog_main_highlight,
        blog_post_wrap_up: bd.blog_post_wrap_up,
        user: {
          user_id: parentBlog.user_id,
          email: parentBlog.email,
          display_name: parentBlog.display_name,
        },
        tags: tagRows.map((tag) => ({ tag_id: tag.tag_id, name: tag.name })),
        images: imgRows.map((img) => ({ blog_img_url: img.blog_img_url })),
        related_blog_post: relRows.map((rel) => ({
          blog_id: rel.blog_id,
          blog_title: rel.blog_title,
        })),
        created_at: bd.created_at,
        updated_at: bd.updated_at,
      };
    });

    return result;
  } catch (error) {
    console.error("Error updating blog detail:", error);
    throw error;
  }
};

/**
 * Delete blog detail by hash (soft delete)
 */
// export const deleteBlogDetailByHashService = async (blog_hash) => {
//   try {
//     if (!blog_hash || typeof blog_hash !== "string") {
//       return {
//         success: false,
//         error: "Bad Request",
//         message: "Provided parameter is invalid.",
//       };
//     }

//     return await connection.useTransaction(async (txConnection) => {
//       // 1) Find blog_detail
//       const [[existing]] = await txConnection.execute(
//         `SELECT bd.id, bd.blog_id, bd.hash, bd.detail_description, bd.blog_main_highlight, bd.blog_post_wrap_up,
//                 bd.created_at, bd.updated_at,
//                 b.blog_img, b.blog_title, b.blog_description,
//                 u.id, u.email, u.display_name
//          FROM blog_detail bd
//          JOIN blog b ON b.blog_id = bd.blog_id
//          JOIN user u ON u.id = b.user_id
//          WHERE bd.hash = ? AND bd.deleted_at IS NULL
//          LIMIT 1`,
//         [blog_hash]
//       );

//       if (!existing) {
//         return null; // controller will send 404
//       }

//       // 2) Soft delete
//       await txConnection.execute(
//         `UPDATE blog_detail SET deleted_at = NOW() WHERE id = ?`,
//         [existing.id]
//       );

//       // 3) Fetch associations for response (tags, images, related posts)
//       const [tagRows] = await txConnection.execute(
//         `SELECT t.id AS tag_id, t.name
//          FROM tag t
//          JOIN blog_detail_tag bdt ON bdt.tag_id = t.id
//          WHERE bdt.blog_detail_id = ?
//          ORDER BY t.name ASC`,
//         [existing.id]
//       );

//       const [imgRows] = await txConnection.execute(
//         `SELECT blog_img_url
//          FROM blog_detail_img
//          WHERE blog_detail_id = ?
//          ORDER BY id ASC`,
//         [existing.id]
//       );

//       const [relRows] = await txConnection.execute(
//         `SELECT rbp.blog_id, b.blog_title
//          FROM related_blog_post rbp
//          JOIN blog b ON b.blog_id = rbp.blog_id
//          WHERE rbp.blog_detail_id = ?
//          ORDER BY rbp.id ASC`,
//         [existing.id]
//       );
//       return { deleted: true, id: relRows.id, deleted_at: relRows.deleted_at };
//     });
//   } catch (error) {
//     console.error("Error deleting blog detail:", error);
//     throw error;
//   }
// };

/**
 * @function deleteBlogDetailByHashService
 * @description Soft-delete a blog_detail and all of its associations.
 *              Sets deleted_at = NOW() (and updated_at = NOW()) on:
 *              - blog_detail
 *              - blog_detail_tag
 *              - blog_detail_img
 *              - related_blog_post
 *              Returns { deleted: true, id, deleted_at } or null if not found.
 * @param {string} hash - The blog_detail.hash to soft-delete.
 * @returns {Promise<{deleted: true, id: number, deleted_at: string} | null>}
 * @throws {Error} Plain error; controller maps to API docs (400/404/500).
 */
export const deleteBlogDetailByHashService = async (hash) => {
  try {
    return await connection.useTransaction(async (txConnection) => {
      // 1) Locate target that isn't already soft-deleted
      const [found] = await txConnection.execute(
        `SELECT id FROM blog_detail WHERE hash = ? AND deleted_at IS NULL LIMIT 1`,
        [hash]
      );
      if (found.length === 0) {
        // Let controller send 404 per the API docs
        return null;
      }
      const blogDetailId = found[0].id;

      // 2) Soft-delete child rows first (prevents “ghost” actives)
      await txConnection.execute(
        `UPDATE blog_detail_tag
           SET deleted_at = NOW(), updated_at = NOW()
         WHERE blog_detail_id = ? AND deleted_at IS NULL`,
        [blogDetailId]
      );
      await txConnection.execute(
        `UPDATE blog_detail_img
           SET deleted_at = NOW(), updated_at = NOW()
         WHERE blog_detail_id = ? AND deleted_at IS NULL`,
        [blogDetailId]
      );
      await txConnection.execute(
        `UPDATE related_blog_post
           SET deleted_at = NOW(), updated_at = NOW()
         WHERE blog_detail_id = ? AND deleted_at IS NULL`,
        [blogDetailId]
      );

      // 3) Soft-delete parent row
      const [upd] = await txConnection.execute(
        `UPDATE blog_detail
            SET deleted_at = NOW(), updated_at = NOW()
          WHERE id = ? AND deleted_at IS NULL`,
        [blogDetailId]
      );
      if (upd.affectedRows !== 1) {
        throw new Error("Failed to delete blog_detail.");
      }

      // 4) Read back the deleted_at timestamp for response
      const [[row]] = await txConnection.execute(
        ` SELECT id, deleted_at FROM blog_detail WHERE id = ? LIMIT 1`,
        [blogDetailId]
      );

      return { deleted: true, id: row.id, deleted_at: row.deleted_at };
    });
  } catch (error) {
    console.error("Error deleting blog detail by hash:", error);
    throw error; // let controller map to 500
  }
};
