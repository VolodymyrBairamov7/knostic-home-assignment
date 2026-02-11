import express from "express";
import cors from "cors";
import { PrismaClient } from "@prisma/client";
import { ProductFilterSchema, ProductUpdateSchema } from "./validation";
import { ZodError } from "zod";

const prisma = new PrismaClient();
const app = express();

app.use(cors());
app.use(express.json());

// Error handler middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "Validation failed",
      details: err.issues.map(e => ({
        field: e.path.join("."),
        message: e.message,
      })),
    });
  }
  next();
});

app.get("/products", async (req, res) => {
  try {
    // Validate and parse query parameters
    const filters = ProductFilterSchema.parse(req.query);
    const { page: pageNum, limit: limitNum, category, minPrice, maxPrice, search } = filters;

    const where: any = {};

    // Category filter
    if (category) {
      where.category = String(category);
    }

    // Price range filter
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = minPrice;
      if (maxPrice) where.price.lte = maxPrice;
    }

    // Search by name filter
    if (search) {
      where.name = {
        contains: String(search),
      };
    }

    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
        include: { store: true },
        orderBy: { id: 'desc' }
      }),
      prisma.product.count({ where }),
    ]);

    res.json({
      data: items,
      meta: {
        total,
        limit: limitNum,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        error: "Invalid query parameters",
        details: error.issues.map(e => ({
          field: e.path.join("."),
          message: e.message,
        })),
      });
    }
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

app.put("/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid product ID" });
    }

    // Validate request body (all fields optional for PATCH-like behavior)
    const updateData = ProductUpdateSchema.parse(req.body);

    const updated = await prisma.product.update({
      where: { id },
      data: updateData,
      include: { store: true },
    });

    res.json(updated);
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        error: "Invalid request data",
        details: error.issues.map(e => ({
          field: e.path.join("."),
          message: e.message,
        })),
      });
    }
    console.error("Update error:", error);
    res.status(400).json({ error: "Update failed" });
  }
});

app.get("/products/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({ message: "Invalid product id" });
  }

  const product = await prisma.product.findUnique({
    where: { id },
    include: { store: true },
  });

  if (!product) return res.status(404).json({ message: "Not found" });

  res.json(product);
});

app.get("/stats", async (req, res) => {
  try {
    const [totalProducts, totalStores, allProducts, categoryCounts, storeCounts] = await Promise.all([
      prisma.product.count(),
      prisma.store.count(),
      prisma.product.findMany(),
      prisma.product.groupBy({
        by: ['category'],
        _count: {
          id: true,
        },
      }),
      prisma.product.groupBy({
        by: ['storeId'],
        _count: {
          id: true,
        },
      }),
    ]);

    const totalInventoryValue = allProducts.reduce(
      (sum, p) => sum + p.price * p.quantity,
      0
    );

    const averagePrice = totalProducts > 0
      ? allProducts.reduce((sum, p) => sum + p.price, 0) / totalProducts
      : 0;

    const storesData = await prisma.store.findMany({
      select: { id: true, name: true },
    });

    const storeStats = storesData.map((store) => {
      const storeProductCount = storeCounts.find(sc => sc.storeId === store.id)?._count.id || 0;
      const storeProducts = allProducts.filter(p => p.storeId === store.id);
      const storeInventoryValue = storeProducts.reduce((sum, p) => sum + p.price * p.quantity, 0);
      return {
        id: store.id,
        name: store.name,
        productCount: storeProductCount,
        inventoryValue: storeInventoryValue,
      };
    });

    res.json({
      totalProducts,
      totalStores,
      totalInventoryValue,
      averagePrice: Math.round(averagePrice * 100) / 100,
      categoryCounts: categoryCounts.map(cc => ({
        category: cc.category,
        count: cc._count.id,
      })),
      storeStats,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

app.listen(4000, () => console.log("Server running on 4000"));
