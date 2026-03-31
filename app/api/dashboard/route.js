import { NextResponse } from "next/server";
import pool from "../../../lib/db";

export async function GET() {
  const client = await pool.connect();

  try {
    const salesRes = await client.query(
      "SELECT COALESCE(SUM(total_price), 0) as total FROM sales",
    );
    const totalRevenue = parseFloat(salesRes.rows[0].total);

    const purchRes = await client.query(
      "SELECT COALESCE(SUM(total_cost), 0) as total FROM purchases",
    );
    const totalCost = parseFloat(purchRes.rows[0].total);

    const stockRes = await client.query(
      "SELECT COUNT(*) as count FROM products WHERE stock <= min_stock",
    );
    const lowStockCount = parseInt(stockRes.rows[0].count);

    const chartQuery = `
      WITH dates AS (
        SELECT current_date - i AS date
        FROM generate_series(0, 6) i
      )
      SELECT
        to_char(d.date, 'DD/MM') as day,
        COALESCE(SUM(s.total_price), 0) as sales,
        COALESCE(SUM(p.total_cost), 0) as purchases
      FROM dates d
      LEFT JOIN sales s ON s.created_at::date = d.date
      LEFT JOIN purchases p ON p.created_at::date = d.date
      GROUP BY d.date
      ORDER BY d.date ASC;
    `;
    const chartRes = await client.query(chartQuery);

    return NextResponse.json(
      {
        cards: {
          revenue: totalRevenue,
          cost: totalCost,
          profit: totalRevenue - totalCost,
          lowStock: lowStockCount,
        },
        chartData: chartRes.rows.map((row) => ({
          name: row.day,
          Vendas: parseFloat(row.sales),
          Compras: parseFloat(row.purchases),
        })),
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Erro no Dashboard:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    client.release();
  }
}
