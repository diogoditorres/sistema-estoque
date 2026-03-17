import { NextResponse } from 'next/server';
import pool from '../../../lib/db';

export async function GET() {
  try {
    const client = await pool.connect();
    
    const query = `
      SELECT 
        s.created_at as date,
        'SAÍDA' as type,
        p.name as product_name,
        'Qtd: ' || s.quantity || ' | Vendedor: ' || s.seller_name || COALESCE(' | Cliente: ' || NULLIF(s.customer_name, ''), '') as details
      FROM sales s
      JOIN products p ON s.product_id = p.id

      UNION ALL

      SELECT 
        pu.created_at as date,
        'ENTRADA' as type,
        p.name as product_name,
        'Qtd: ' || pu.quantity || ' | Fornecedor: ' || pu.supplier_name as details
      FROM purchases pu
      JOIN products p ON pu.product_id = p.id

      UNION ALL

      SELECT 
        sa.created_at as date,
        'AJUSTE' as type,
        p.name as product_name,
        'De ' || sa.old_stock || ' para ' || sa.new_stock || ' | Motivo: ' || sa.justification as details
      FROM stock_adjustments sa
      JOIN products p ON sa.product_id = p.id

      ORDER BY date DESC
    `;
    
    const result = await client.query(query);
    client.release();

    return NextResponse.json(result.rows, { status: 200 });
  } catch (error) {
    console.error('Erro ao buscar histórico:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}