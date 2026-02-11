import { useEffect, useState } from "react";
import { getStats, type DashboardStats } from "../api";
import { Loading } from "../components/Loading";
import { ErrorMessage } from "../components/ErrorMessage";
import { EmptyPlaceholder } from "../components/EmptyPlaceholder";

function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await getStats();
        setStats(response.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load stats");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} />;
  if (!stats) return <ErrorMessage message="No data available" />;

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Products</h3>
          <p className="stat-value">{stats.totalProducts}</p>
        </div>

        <div className="stat-card">
          <h3>Total Stores</h3>
          <p className="stat-value">{stats.totalStores}</p>
        </div>

        <div className="stat-card">
          <h3>Total Inventory Value</h3>
          <p className="stat-value">${stats.totalInventoryValue.toFixed(2)}</p>
        </div>

        <div className="stat-card">
          <h3>Average Price</h3>
          <p className="stat-value">${stats.averagePrice.toFixed(2)}</p>
        </div>
      </div>

      <div className="dashboard-section">
        <h2>Products by Category</h2>
        {stats.categoryCounts.length > 0 ? (
          <div className="category-list">
            {stats.categoryCounts.map((cat) => (
              <div key={cat.category} className="category-item">
                <span className="category-name">{cat.category}</span>
                <span className="category-count">{cat.count} products</span>
              </div>
            ))}
          </div>
        ) : (
          <EmptyPlaceholder message="No categories available" />
        )}
      </div>

      <div className="dashboard-section">
        <h2>Store Performance</h2>
        {stats.storeStats.length > 0 ? (
          <div className="stores-table">
            <table>
              <thead>
                <tr>
                  <th>Store Name</th>
                  <th>Product Count</th>
                  <th>Inventory Value</th>
                </tr>
              </thead>
              <tbody>
                {stats.storeStats.map((store) => (
                  <tr key={store.id}>
                    <td>{store.name}</td>
                    <td>{store.productCount}</td>
                    <td>${store.inventoryValue.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyPlaceholder message="No stores available" />
        )}
      </div>
    </div>
  );
}

export default Dashboard;
