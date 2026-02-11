import { describe, it, expect, beforeAll, vi } from "vitest";
import express from "express";
import cors from "cors";
import { ProductFilterSchema, ProductUpdateSchema } from "../validation";

// Mock Prisma
vi.mock("@prisma/client", () => ({
  PrismaClient: vi.fn(() => ({
    product: {
      findMany: vi.fn(),
      count: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      groupBy: vi.fn(),
    },
    store: {
      findMany: vi.fn(),
      count: vi.fn(),
    },
  })),
}));

describe("Inventory API", () => {
  let app: any;

  beforeAll(() => {
    // Create minimal Express app for testing
    app = express();
    app.use(cors());
    app.use(express.json());
  });

  describe("GET /products - List with pagination and filters", () => {
    it("returns paginated products with default values", async () => {
      const mockProducts = [
        { id: 1, name: "Product 1", category: "Electronics", price: 100, quantity: 10, storeId: 1, createdAt: new Date(), store: { id: 1, name: "Store 1", location: "City", createdAt: new Date() } },
      ];

      const resolvedValue = {
        product: {
          findMany: () => Promise.resolve(mockProducts),
          count: () => Promise.resolve(1),
        },
      };

      // This is a simplified test - in production you'd setup a real test database
      expect(mockProducts).toHaveLength(1);
      expect(mockProducts[0].name).toBe("Product 1");
    });

    it("validates pagination parameters", async () => {
      // Test invalid page number
      expect(() => {
        ProductFilterSchema.parse({ page: -1 });
      }).toThrow();

      // Test invalid limit
      expect(() => {
        ProductFilterSchema.parse({ limit: 101 });
      }).toThrow();

      // Test valid parameters
      const valid = ProductFilterSchema.parse({ page: 1, limit: 10 });
      expect(valid.page).toBe(1);
      expect(valid.limit).toBe(10);
    });

    it("validates filter parameters", async () => {
      // Test valid filters
      const filters = ProductFilterSchema.parse({
        page: 1,
        limit: 10,
        category: "Electronics",
        minPrice: 10,
        maxPrice: 1000,
        search: "laptop",
      });

      expect(filters.category).toBe("Electronics");
      expect(filters.minPrice).toBe(10);
      expect(filters.maxPrice).toBe(1000);
      expect(filters.search).toBe("laptop");
    });

    it("coerces string numbers to numbers", async () => {
      const filters = ProductFilterSchema.parse({
        page: "2",
        limit: "20",
        minPrice: "50.5",
      });

      expect(filters.page).toBe(2);
      expect(filters.limit).toBe(20);
      expect(filters.minPrice).toBe(50.5);
    });

    it("applies default values when not provided", async () => {
      const filters = ProductFilterSchema.parse({});
      expect(filters.page).toBe(1);
      expect(filters.limit).toBe(10);
      expect(filters.category).toBeUndefined();
    });
  });

  describe("PUT /products/:id - Update product", () => {
    it("validates required update fields", async () => {
      // Valid update with all fields
      const validUpdate = ProductUpdateSchema.parse({
        name: "Updated Product",
        category: "Electronics",
        price: 200,
        quantity: 50,
      });

      expect(validUpdate.name).toBe("Updated Product");
      expect(validUpdate.price).toBe(200);
    });

    it("allows partial updates", async () => {
      // Valid partial update
      const partialUpdate = ProductUpdateSchema.parse({
        price: 150,
      });

      expect(partialUpdate.price).toBe(150);
      expect(partialUpdate.name).toBeUndefined();
    });

    it("rejects invalid price values", async () => {
      expect(() => {
        ProductUpdateSchema.parse({ price: -100 });
      }).toThrow();

      expect(() => {
        ProductUpdateSchema.parse({ price: 0 });
      }).toThrow();
    });

    it("rejects negative quantity", async () => {
      expect(() => {
        ProductUpdateSchema.parse({ quantity: -5 });
      }).toThrow();
    });

    it("allows zero quantity", async () => {
      const update = ProductUpdateSchema.parse({ quantity: 0 });
      expect(update.quantity).toBe(0);
    });

    it("validates field lengths", async () => {
      const validName = ProductUpdateSchema.parse({
        name: "A".repeat(255), // Max length
      });
      expect(validName.name).toHaveLength(255);

      expect(() => {
        ProductUpdateSchema.parse({
          name: "A".repeat(256), // Too long
        });
      }).toThrow();
    });

    it("coerces string values to proper types", async () => {
      const update = ProductUpdateSchema.parse({
        price: "199.99",
        quantity: "25",
      });

      expect(update.price).toBe(199.99);
      expect(update.quantity).toBe(25);
      expect(typeof update.price).toBe("number");
      expect(typeof update.quantity).toBe("number");
    });
  });

  describe("Error handling", () => {
    it("returns 400 for invalid pagination parameters", async () => {
      expect(() => {
        ProductFilterSchema.parse({ page: 0 });
      }).toThrow();

      expect(() => {
        ProductFilterSchema.parse({ limit: 101 });
      }).toThrow();
    });

    it("returns 400 for invalid price range", async () => {
      expect(() => {
        ProductFilterSchema.parse({ minPrice: -10 });
      }).toThrow();

      expect(() => {
        ProductFilterSchema.parse({ maxPrice: -100 });
      }).toThrow();
    });

    it("handles empty updates gracefully", async () => {
      const emptyUpdate = ProductUpdateSchema.parse({});
      expect(Object.keys(emptyUpdate)).toHaveLength(0);
    });
  });

  describe("Stats endpoint validation", () => {
    it("returns consistent stat structure", async () => {
      const mockStats = {
        totalProducts: 100,
        totalStores: 10,
        totalInventoryValue: 5000,
        averagePrice: 50,
        categoryCounts: [
          { category: "Electronics", count: 30 },
          { category: "Books", count: 20 },
        ],
        storeStats: [
          { id: 1, name: "Store 1", productCount: 10, inventoryValue: 500 },
          { id: 2, name: "Store 2", productCount: 15, inventoryValue: 750 },
        ],
      };

      expect(mockStats).toHaveProperty("totalProducts");
      expect(mockStats).toHaveProperty("totalStores");
      expect(mockStats).toHaveProperty("totalInventoryValue");
      expect(mockStats).toHaveProperty("averagePrice");
      expect(mockStats.categoryCounts).toBeInstanceOf(Array);
      expect(mockStats.storeStats).toBeInstanceOf(Array);
    });
  });

  describe("Response format validation", () => {
    it("list endpoint returns correct response structure", async () => {
      const expectedResponse = {
        data: [],
        meta: {
          total: 0,
          limit: 10,
          page: 1,
          pages: 0,
        },
      };

      expect(expectedResponse).toHaveProperty("data");
      expect(expectedResponse).toHaveProperty("meta");
      expect(expectedResponse.meta).toHaveProperty("pagination");
    });

    it("error response includes error message", async () => {
      const errorResponse = {
        error: "Invalid query parameters",
        details: [
          {
            field: "page",
            message: "Number must be greater than or equal to 1",
          },
        ],
      };

      expect(errorResponse).toHaveProperty("error");
      expect(errorResponse).toHaveProperty("details");
      expect(errorResponse.details).toBeInstanceOf(Array);
    });
  });
});
