import { useState } from "react";
import type { Product } from "../types";
import { ErrorMessage } from "./ErrorMessage";
import { categories } from "../constants";

type Props = {
  initialValues: Pick<Product, "name" | "category" | "price" | "quantity">;
  onSubmit: (values: {
    name: string;
    category: string;
    price: number;
    quantity: number;
  }) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
  error?: string | null;
};

export function ProductForm({
  initialValues,
  onSubmit,
  onCancel,
  loading = false,
  error: submitError,
}: Props) {
  const [form, setForm] = useState(initialValues);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]:
        e.target.name === "price" || e.target.name === "quantity"
          ? Number(e.target.value)
          : e.target.value,
    }));
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      setError("Name is required");
      return;
    }

    if (form.price < 0) {
      setError("Price must be positive");
      return;
    }

    if (form.quantity < 0) {
      setError("Quantity must be positive");
      return;
    }

    setError(null);
    await onSubmit(form);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <h2>Edit Product</h2>

      {(error || submitError) && <ErrorMessage message={error || submitError} />}

      <input
        name="name"
        value={form.name}
        onChange={handleChange}
        placeholder="Name"
      />

      <select name="category" value={form.category} onChange={handleChange}>
        {categories.map((category) => (
          <option key={category} value={category}>{category}</option>
        ))}
      </select>

      <input
        name="price"
        type="number"
        value={form.price}
        onChange={handleChange}
        placeholder="Price"
      />

      <input
        name="quantity"
        type="number"
        value={form.quantity}
        onChange={handleChange}
        placeholder="Quantity"
      />

      <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
        <button onClick={handleSubmit} disabled={loading}>
          {loading ? "Saving..." : "Save"}
        </button>
        <button onClick={onCancel} className="default">Cancel</button>
      </div>
    </div>
  );
}
