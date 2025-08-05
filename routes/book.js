
const express = require("express");
const fs = require("fs");
const path = require("path");
const router = express.Router();
const validateBook = require("../middleware/validate");

const filePath = path.join(__dirname, "../data_book/books.json");


function readBooks() {
  const data = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(data);
}



function writeBooks(books) {
  fs.writeFileSync(filePath, JSON.stringify(books, null, 2), "utf-8");
}

// get all books
router.get("/", (req, res) => {
  try {
    let { limit, offset, search } = req.query;
    let results = readBooks();

    if (search) {
      search = search.toLowerCase();
      results = results.filter(
        (a) =>
          a.title.toLowerCase().includes(search) ||
          a.author.toLowerCase().includes(search)
      );
    }

    if (offset) {
      const parsedOffset = parseInt(offset);
      if (!isNaN(parsedOffset)) results = results.slice(parsedOffset);
    }

    if (limit) {
      const parsedLimit = parseInt(limit);
      if (!isNaN(parsedLimit)) results = results.slice(0, parsedLimit);
    }

    res.status(200).json(results);
  } catch (error) {
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// get book by ID
router.get("/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const books = readBooks();
  const book = books.find((b) => b.id === id);

  if (!book) {
    return res.status(404).json({ error: "Book not found" });
  }

  res.status(200).json(book);
});

// post new book
router.post("/", validateBook, (req, res) => {
  const { title, author } = req.body;
  const books = readBooks();

  const exists = books.find((b) => b.title === title && b.author === author);
  if (exists) {
    return res.status(409).json({
      error: "Conflict",
      message: "A book with the same title and author already exists.",
    });
  }

  const newBook = {
    id: books.length ? books[books.length - 1].id + 1 : 1,
    title,
    author,
  };

  books.push(newBook);
  writeBooks(books);

  res.status(201).json({
    ...newBook,
    message: "Book created successfully.",
  });
});

//update a book
router.put('/:id', (req, res) => {
  const bookId = parseInt(req.params.id);
  const updatedData = req.body;

  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) return res.status(500).json({ error: 'Failed to read books data.' });

    let books = JSON.parse(data);
    const index = books.findIndex(book => book.id === bookId);

    if (index === -1) {
      return res.status(404).json({ error: 'Book not found.' });
    }

    // Merge existing book with new data
    books[index] = { ...books[index], ...updatedData, id: bookId };

    fs.writeFile(filePath, JSON.stringify(books, null, 2), err => {
      if (err) return res.status(500).json({ error: 'Failed to update book.' });

      res.json({ message: 'Book updated successfully.', book: books[index] });
    });
  });
});

module.exports = router;
