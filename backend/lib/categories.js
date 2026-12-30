const Category = require("../models/Category");
const { publishedFilter } = require("./publication");
function publicCategories() {
  return Category.aggregate([
    {
      $lookup: {
        from: "posts",
        let: { name: "$name" },
        pipeline: [
          {
            $match: {
              ...publishedFilter(),
              $expr: { $in: ["$$name", "$categories"] },
            },
          },
          { $count: "total" },
        ],
        as: "counts",
      },
    },
    {
      $project: {
        name: 1,
        slug: 1,
        description: 1,
        icon: 1,
        count: { $ifNull: [{ $arrayElemAt: ["$counts.total", 0] }, 0] },
      },
    },
    { $sort: { name: 1 } },
  ]);
}
module.exports = { publicCategories };
