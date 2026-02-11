import { useCallback, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import type { Product } from "../types";
import { getProductById, updateProduct } from "../api";
import { ErrorMessage } from "../components/ErrorMessage";
import { Loading } from "../components/Loading";
import { ProductForm } from "../components/ProductForm";

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchProduct = useCallback(async () => {
    if (!id) return;

    try {
      setLoading(true);
      const { data } = await getProductById(id);
      setProduct(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  const handleUpdate = async (values: any) => {
    if (!id) return;

    try {
      setSaving(true);
      const { data } = await updateProduct(id, values);
      setProduct(data);
      setIsEditing(false);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;

  if (error && !isEditing) {
    return (
      <div style={{ padding: 20 }}>
        <Link to="/">← Back</Link>
        <ErrorMessage message={error} />
      </div>
    );
  }

  if (!product) return null;

  const inventoryValue = product.price * product.quantity;

  const stockStatus =
    product.quantity === 0
      ? { label: "Out of stock", color: "red" }
      : product.quantity < 10
      ? { label: "Low stock", color: "orange" }
      : { label: "In stock", color: "green" };

  return (
    <div style={{ padding: 20, maxWidth: 600 }}>
      <Link to="/">← Back to Products</Link>

      <div
        style={{
          marginTop: 20,
          padding: 20,
          border: "1px solid #ddd",
          borderRadius: 8,
        }}
      >
        {!isEditing ? (
          <>
            <h1>{product.name}</h1>

            <p><strong>Category:</strong> {product.category}</p>
            <p><strong>Price:</strong> ${product.price}</p>
            <p><strong>Quantity:</strong> {product.quantity}</p>

            <p>
              <strong>Status:</strong>{" "}
              <span style={{ color: stockStatus.color }}>
                {stockStatus.label}
              </span>
            </p>

            <p>
              <strong>Total Inventory Value:</strong> ${inventoryValue}
            </p>

            <hr />

            <h3>Store Information</h3>
            <p><strong>Name:</strong> {product.store.name}</p>
            <p><strong>Location:</strong> {product.store.location}</p>

            <button
              style={{ marginTop: 15 }}
              onClick={() => setIsEditing(true)}
            >
              Edit Product
            </button>
          </>
        ) : (
          <ProductForm
            initialValues={{
              name: product.name,
              category: product.category,
              price: product.price,
              quantity: product.quantity,
            }}
            onSubmit={handleUpdate}
            onCancel={() => setIsEditing(false)}
            loading={saving}
            error={error}
          />
        )}
      </div>
    </div>
  );
}
