"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const categories = [
    "Electronics",
    "Furniture",
    "Clothing",
    "Sports",
    "Books",
    "Toys",
    "Groceries"
];
function randomFrom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}
function randomPrice(min, max) {
    return Number((Math.random() * (max - min) + min).toFixed(2));
}
function randomQuantity() {
    return Math.floor(Math.random() * 100) + 1;
}
async function main() {
    await prisma.product.deleteMany();
    await prisma.store.deleteMany();
    const storesData = [
        { name: "Central Market", location: "Kyiv" },
        { name: "Tech Plaza", location: "Lviv" },
        { name: "Home Comfort", location: "Odesa" },
        { name: "Sport Arena", location: "Dnipro" },
        { name: "Book Haven", location: "Kharkiv" },
        { name: "Fashion Hub", location: "Zaporizhzhia" },
        { name: "Kids World", location: "Vinnytsia" },
        { name: "Fresh Mart", location: "Poltava" },
        { name: "Urban Store", location: "Chernihiv" },
        { name: "Mega Center", location: "Ivano-Frankivsk" }
    ];
    for (const storeData of storesData) {
        await prisma.store.create({
            data: {
                name: storeData.name,
                location: storeData.location,
                products: {
                    create: Array.from({ length: 6 }).map((_, i) => ({
                        name: `${randomFrom(categories)} Product ${i + 1}`,
                        category: randomFrom(categories),
                        price: randomPrice(10, 2000),
                        quantity: randomQuantity()
                    }))
                }
            }
        });
    }
    console.log("Seeded 10 stores with products");
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
