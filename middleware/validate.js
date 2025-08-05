
module.exports = function validateBook(req, res, next) {
    const { title, author } = req.body;
  
    if (
      !title ||
      typeof title !== "string" ||
      title.length < 2 ||
      title.length > 255
    ) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Title is required and must be a string between 2 and 255 characters.",
      });
    }
  
    if (
      !author ||
      typeof author !== "string" ||
      author.length < 2 ||
      author.length > 255
    ) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Author is required and must be a string between 2 and 255 characters.",
      });
    }
  
    next();
  };
  