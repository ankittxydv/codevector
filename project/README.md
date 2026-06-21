# Product API

A Node.js + Express + MongoDB backend that serves 200,000 products with cursor-based pagination.

## Prerequisites

- Node.js 18+
- MongoDB running locally on port 27017

## Setup

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
```

## Environment Variables

| Variable      | Description                  | Default                              |
| ------------- | ---------------------------- | ------------------------------------ |
| `PORT`        | Server port                  | `3000`                               |
| `MONGODB_URI` | MongoDB connection string    | `mongodb://localhost:27017/product-api` |

## Seed the Database

Generates 200,000 products with realistic names across 5 categories.

```bash
npm run seed
```

## Start the Server

```bash
npm start
```

## API

### GET /products

Returns products sorted newest first with cursor-based pagination.

**Query Parameters**

| Parameter | Type   | Default | Description                             |
| --------- | ------ | ------- | --------------------------------------- |
| `category`| string | —       | Filter by category                      |
| `cursor`  | string | —       | Cursor from previous response           |
| `limit`   | number | 20      | Products per page (max 100)             |

**Example Requests**

```bash
# First page — all products
curl "http://localhost:3000/products?limit=5"

# First page — filtered by category
curl "http://localhost:3000/products?category=Electronics&limit=5"

# Second page — use nextCursor from previous response
curl "http://localhost:3000/products?cursor=eyJjcmVhdGVkQXQiOiIyMDI1LTA2LTIxVDEwOjAwOjAwLjAwMFoiLCJfaWQiOiI2N2ZmYzEyMzQ1Njc4OTAxMjM0NTY3ODkifQ==&limit=5"
```

**Example Response**

```json
{
  "products": [
    {
      "_id": "67ffc1234567890123456789",
      "name": "Samsung Galaxy S25",
      "category": "Electronics",
      "createdAt": "2026-06-20T12:00:00.000Z",
      "updatedAt": "2026-06-20T12:00:00.000Z",
      "__v": 0
    }
  ],
  "nextCursor": "eyJjcmVhdGVkQXQiOiIyMDI2LTA2LTIwVDEyOjAwOjAwLjAwMFoiLCJfaWQiOiI2N2ZmYzEyMzQ1Njc4OTAxMjM0NTY3ODkifQ=="
}
```

When `nextCursor` is an empty string, there are no more pages.

## Pagination Design

### How Cursor Pagination Works

1. Each response returns the last product's `createdAt` and `_id` encoded as a base64 cursor.
2. The client sends this cursor in the next request.
3. The server finds products that sort **before** the cursor in `{ createdAt: -1, _id: -1 }` order.
4. The `_id` tiebreaker ensures correct ordering when multiple products share the same `createdAt`.

```javascript
// The query used for the second page onward:
{
  $or: [
    { createdAt: { $lt: <cursor.createdAt> } },
    { createdAt: <cursor.createdAt>, _id: { $lt: <cursor._id> } }
  ]
}
```

### Why Cursor Pagination Is Better Than Skip/Limit

| Problem                     | skip/limit                          | cursor                                |
| --------------------------- | ----------------------------------- | ------------------------------------- |
| New products inserted       | Duplicates or missed products       | Pagination stays correct              |
| Performance on large datasets| Skipping many docs is slow (O(n))   | Index scan is fast (O(log n))         |
| Consistency under write load| Pagination shifts as data changes   | Cursor anchors to a fixed position    |

Skip/limit pagination tells MongoDB "skip the first N documents." If new products are inserted, N changes meaning — users see duplicates or miss items. Cursor pagination says "give me documents after this specific point," which is unaffected by inserts.

Cursor pagination also scales better because skip becomes slow on large offsets (MongoDB still has to walk through all skipped documents), while cursor queries always use an index and stay fast.

## Indexes

```javascript
// Used when no category filter is provided
productSchema.index({ createdAt: -1, _id: -1 });

// Used when filtering by category
productSchema.index({ category: 1, createdAt: -1, _id: -1 });
```

- Both indexes support the sort `{ createdAt: -1, _id: -1 }` without an in-memory sort.
- The compound index on `{ category, createdAt, _id }` covers filtering by category first, then sorting.
- The `_id` field is included in both indexes so the `$or` cursor query can be resolved from the index alone.
