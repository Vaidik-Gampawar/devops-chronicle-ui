const Category = require("../models/Category");
const Post = require("../models/Post");
const { publishedFilter } = require("../lib/publication");

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
exports.getCategories = async (req, res) => {
  try {
    // Aggregation to count published posts per category
    const categories = await Category.aggregate([
      {
        $lookup: {
          from: "posts",
          let: { categoryName: "$name" },
          pipeline: [
            {
              $match: {
                ...publishedFilter(),
                $expr: { $in: ["$$categoryName", "$categories"] },
              },
            },
          ],
          as: "posts",
        },
      },
      {
        $project: {
          name: 1,
          slug: 1,
          description: 1,
          icon: 1,
          count: {
            $size: {
              $filter: {
                input: "$posts",
                as: "post",
                cond: { $literal: true },
              },
            },
          },
        },
      },
      { $sort: { name: 1 } },
    ]);
    res.status(200).json(categories);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching categories", error: error.message });
  }
};

// @desc    Create a new category
// @route   POST /api/categories
// @access  Private/Admin
exports.createCategory = async (req, res) => {
  try {
    const { name, slug, description, icon } = req.body;

    const existingCategory = await Category.findOne({ slug });
    if (existingCategory) {
      return res
        .status(400)
        .json({ message: "A category with this slug already exists." });
    }

    const category = await Category.create({ name, slug, description, icon });
    res.status(201).json(category);
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res
        .status(400)
        .json({ message: "Validation Error", errors: messages });
    }
    res
      .status(500)
      .json({ message: "Error creating category", error: error.message });
  }
};

// @desc    Update a category
// @route   PUT /api/categories/:id
// @access  Private/Admin
exports.updateCategory = async (req, res) => {
  try {
    const { name, slug, description, icon } = req.body;

    // Check for slug conflict
    if (slug) {
      const existingConflicting = await Category.findOne({
        slug,
        _id: { $ne: req.params.id },
      });
      if (existingConflicting) {
        return res
          .status(400)
          .json({ message: "Another category is already using this slug." });
      }
    }

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { name, slug, description, icon },
      { new: true, runValidators: true },
    );

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    res.status(200).json(category);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating category", error: error.message });
  }
};

// @desc    Delete a category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
exports.deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }
    await category.deleteOne();
    res.status(200).json({ message: "Category removed" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting category", error: error.message });
  }
};
