"use client";
import { useState, useEffect, FormEvent } from "react";
import Link from "next/link";

interface Product {
  id: number;
  name: string;
  price: string;
  stock: number;
  min_stock: number;
  unit: string;
  category: string;
}

export default function Home() {
  // Autenticação
  const [userRole, setUserRole] = useState<"GERENTE" | "VENDEDOR" | null>(null);
  const [pinInput, setPinInput] = useState("");
  const [loginError, setLoginError] = useState(false);

  // Estados do produto e busca
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("Todas");

  // Modais
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isSaleModalOpen, setIsSaleModalOpen] = useState(false);
  const [productToSell, setProductToSell] = useState<Product | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [productToAdd, setProductToAdd] = useState<Product | null>(null);

  // Formulários
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    stock: "",
    min_stock: "5",
    unit: "un",
    justification: "",
    category: "Geral",
  });

  const [saleData, setSaleData] = useState({
    quantity: "1",
    seller_name: "",
    customer_name: "",
    customer_phone: "",
    customer_email: "",
  });

  const [addData, setAddData] = useState({
    quantity: "1",
    total_cost: "",
    supplier_name: "",
  });

  // Categorias
  const categoriasDisponiveis = [
    "Geral",
    "Ferramentas",
    "Hidráulica",
    "Elétrica",
    "Tintas",
    "Construção",
  ];

  // Função de login
  function handleLogin(e: FormEvent) {
    e.preventDefault();
    if (pinInput === "1234") {
      setUserRole("GERENTE");
      setLoginError(false);
    } else if (pinInput === "0000") {
      setUserRole("VENDEDOR");
      setLoginError(false);
    } else {
      setLoginError(true);
    }
  }

  function handleLogout() {
    setUserRole(null);
    setPinInput("");
  }

  async function fetchProducts() {
    try {
      const response = await fetch("/api/products");
      const data = await response.json();
      if (Array.isArray(data)) setProducts(data);
      else setProducts([]);
    } catch (error) {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleSellSubmit(e: FormEvent) {
    e.preventDefault();
    if (!productToSell) return;

    const quantityToSell = parseInt(saleData.quantity);
    if (quantityToSell > productToSell.stock)
      return alert("Quantidade maior que o estoque atual!");

    setProducts(
      products.map((p) =>
        p.id === productToSell.id
          ? { ...p, stock: p.stock - quantityToSell }
          : p,
      ),
    );
    setIsSaleModalOpen(false);

    try {
      const response = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: productToSell.id,
          quantity: quantityToSell,
          seller_name: saleData.seller_name,
          customer_name: saleData.customer_name,
          customer_phone: saleData.customer_phone,
          customer_email: saleData.customer_email,
        }),
      });
      if (!response.ok) fetchProducts();
    } catch {
      fetchProducts();
    }
  }

  async function handleAddSubmit(e: FormEvent) {
    e.preventDefault();
    if (!productToAdd) return;

    const quantityToAdd = parseInt(addData.quantity);
    setProducts(
      products.map((p) =>
        p.id === productToAdd.id ? { ...p, stock: p.stock + quantityToAdd } : p,
      ),
    );
    setIsAddModalOpen(false);

    try {
      const response = await fetch("/api/purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: productToAdd.id,
          quantity: quantityToAdd,
          total_cost: parseFloat(addData.total_cost),
          supplier_name: addData.supplier_name,
        }),
      });
      if (!response.ok) fetchProducts();
    } catch {
      fetchProducts();
    }
  }

  async function handleProductSubmit(e: FormEvent) {
    e.preventDefault();
    if (editingId) {
      const originalProduct = products.find((p) => p.id === editingId);
      if (
        originalProduct &&
        originalProduct.stock.toString() !== formData.stock &&
        formData.justification.trim() === ""
      ) {
        return alert(
          "Você alterou o número do estoque manualmente. Preencha a justificativa.",
        );
      }
    }

    try {
      const url = editingId ? `/api/products/${editingId}` : "/api/products";
      const method = editingId ? "PUT" : "POST";
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          price: parseFloat(formData.price),
          stock: parseInt(formData.stock),
          min_stock: parseInt(formData.min_stock),
          unit: formData.unit,
          justification: formData.justification,
          category: formData.category,
        }),
      });

      if (response.ok) {
        setIsProductModalOpen(false);
        setEditingId(null);
        fetchProducts();
      } else alert("Erro ao salvar produto");
    } catch (error) {
      console.error(error);
    }
  }

  function openSaleModal(product: Product) {
    setProductToSell(product);
    setSaleData({
      quantity: "1",
      seller_name: userRole === "VENDEDOR" ? "Vendedor 1" : "",
      customer_name: "",
      customer_phone: "",
      customer_email: "",
    });
    setIsSaleModalOpen(true);
  }

  function openAddModal(product: Product) {
    setProductToAdd(product);
    setAddData({ quantity: "1", total_cost: "", supplier_name: "" });
    setIsAddModalOpen(true);
  }

  function openEditModal(product: Product) {
    setEditingId(product.id);
    setFormData({
      name: product.name,
      price: product.price,
      stock: product.stock.toString(),
      min_stock: product.min_stock.toString(),
      unit: product.unit,
      justification: "",
      category: product.category || "Geral",
    });
    setIsProductModalOpen(true);
  }

  async function handleDelete(id: number, name: string) {
    if (!window.confirm(`Excluir o produto "${name}"?`)) return;
    try {
      const response = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (response.ok) fetchProducts();
      else alert("Erro: " + (await response.json()).error);
    } catch (error) {
      alert("Erro ao excluir.");
    }
  }

  useEffect(() => {
    if (userRole) fetchProducts();
  }, [userRole]);

  // Filtragem de produtos
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCategory =
      filterCategory === "Todas" || p.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  // Tela de login
  if (!userRole) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-sm text-center">
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
            📦
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">
            Sistema de Estoque
          </h1>
          <p className="text-slate-500 mb-6 text-sm">
            Digite seu PIN de acesso
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              placeholder="Ex: 1234"
              className="w-full text-center text-2xl tracking-[0.5em] p-3 border border-slate-300 rounded-lg text-slate-900"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              autoFocus
            />
            {loginError && (
              <p className="text-red-500 text-sm font-medium">
                PIN Incorreto. Tente 1234 (Gerente) ou 0000 (Vendedor)
              </p>
            )}
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition"
            >
              Entrar
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-8 relative">
      <div className="max-w-6xl mx-auto">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Sistema de Estoque
            </h1>
            <p className="text-slate-500">
              Logado como:{" "}
              <span className="font-bold text-blue-600">{userRole}</span>
              <button
                onClick={handleLogout}
                className="ml-2 text-xs text-red-500 hover:underline border ml-3 px-2 rounded"
              >
                Sair
              </button>
            </p>
          </div>

          <div className="flex gap-3">
            {userRole === "GERENTE" && (
              <>
                <Link
                  href="/dashboard"
                  className="bg-indigo-50 border border-indigo-200 text-indigo-700 px-4 py-2 rounded-lg hover:bg-indigo-100 transition shadow-sm font-medium flex items-center"
                >
                  📊 Dashboard
                </Link>
                <Link
                  href="/historico"
                  className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 transition shadow-sm font-medium flex items-center"
                >
                  ⏱️ Histórico
                </Link>
                <button
                  onClick={() => {
                    setEditingId(null);
                    setFormData({
                      name: "",
                      price: "",
                      stock: "",
                      min_stock: "5",
                      unit: "un",
                      justification: "",
                      category: "Geral",
                    });
                    setIsProductModalOpen(true);
                  }}
                  className="bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition shadow-lg"
                >
                  + Novo Produto
                </button>
              </>
            )}
          </div>
        </header>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="🔍 Pesquisar produto por nome..."
              className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 bg-slate-50"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="w-full md:w-64">
            <select
              className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 bg-slate-50"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="Todas">📂 Todas as Categorias</option>
              {categoriasDisponiveis.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-slate-200">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="p-4 font-semibold">Produto</th>
                <th className="p-4 font-semibold">Preço</th>
                <th className="p-4 font-semibold">Estoque</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-center">Ações Rápidas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-4 text-center">
                    Carregando...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-slate-500">
                    Nenhum produto encontrado.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50 transition">
                    <td className="p-4">
                      <div className="font-medium text-slate-900">
                        {product.name}
                      </div>
                      <div className="flex gap-2 mt-1">
                        <span className="text-xs text-slate-500">
                          Un: {product.unit}
                        </span>
                        <span className="text-xs bg-slate-200 text-slate-600 px-2 rounded-full">
                          {product.category || "Geral"}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-slate-700">
                      R$ {parseFloat(product.price).toFixed(2)}
                    </td>
                    <td className="p-4">
                      <span className="font-mono font-bold text-slate-700">
                        {product.stock}
                      </span>
                    </td>
                    <td className="p-4">
                      {product.stock <= product.min_stock ? (
                        <span className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs font-bold">
                          BAIXO
                        </span>
                      ) : (
                        <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-bold">
                          OK
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex justify-center gap-2">
                        {/* VENDEDOR SÓ VÊ O BOTÃO DE VENDER */}
                        {userRole === "GERENTE" && (
                          <button
                            onClick={() => openAddModal(product)}
                            className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition font-medium text-sm"
                          >
                            + Adicionar
                          </button>
                        )}
                        <button
                          onClick={() => openSaleModal(product)}
                          className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 transition font-medium text-sm"
                        >
                          - Vender
                        </button>
                        {userRole === "GERENTE" && (
                          <>
                            <button
                              onClick={() => openEditModal(product)}
                              className="bg-slate-200 text-slate-700 px-3 py-1 rounded hover:bg-slate-300 transition font-medium text-sm"
                            >
                              Editar
                            </button>
                            <button
                              onClick={() =>
                                handleDelete(product.id, product.name)
                              }
                              className="bg-red-100 text-red-600 px-3 py-1 rounded hover:bg-red-200 transition font-medium text-sm"
                            >
                              Excluir
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: PRODUTOS */}
      {isProductModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-xl font-bold mb-4 text-slate-800">
              {editingId ? "Editar Produto / Corrigir Estoque" : "Novo Produto"}
            </h2>
            <form onSubmit={handleProductSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Nome
                </label>
                <input
                  required
                  type="text"
                  className="w-full p-2 border border-slate-300 rounded mt-1 text-slate-900"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Categoria
                </label>
                <select
                  className="w-full p-2 border border-slate-300 rounded mt-1 text-slate-900"
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                >
                  {categoriasDisponiveis.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Preço Venda
                  </label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    className="w-full p-2 border border-slate-300 rounded mt-1 text-slate-900"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Unidade
                  </label>
                  <select
                    className="w-full p-2 border border-slate-300 rounded mt-1 text-slate-900"
                    value={formData.unit}
                    onChange={(e) =>
                      setFormData({ ...formData, unit: e.target.value })
                    }
                  >
                    <option value="un">Unidade</option>
                    <option value="kg">Kg</option>
                    <option value="saco">Saco</option>
                    <option value="metro">Metro</option>
                    <option value="litro">Litro</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Estoque Atual
                  </label>
                  <input
                    required
                    type="number"
                    className="w-full p-2 border border-slate-300 rounded mt-1 text-slate-900"
                    value={formData.stock}
                    onChange={(e) =>
                      setFormData({ ...formData, stock: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Mínimo Ideal
                  </label>
                  <input
                    required
                    type="number"
                    className="w-full p-2 border border-slate-300 rounded mt-1 text-slate-900"
                    value={formData.min_stock}
                    onChange={(e) =>
                      setFormData({ ...formData, min_stock: e.target.value })
                    }
                  />
                </div>
              </div>

              {editingId && (
                <div className="pt-3 border-t border-slate-100">
                  <label className="block text-xs font-bold text-amber-600 mb-1">
                    Motivo da Alteração
                  </label>
                  <textarea
                    rows={2}
                    className="w-full p-2 border border-slate-300 rounded mt-1 text-slate-900 text-sm"
                    value={formData.justification}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        justification: e.target.value,
                      })
                    }
                  />
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="flex-1 px-4 py-2 hover:bg-slate-100 text-slate-600 rounded"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-slate-900 text-white rounded hover:bg-slate-800"
                >
                  Salvar Dados
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isAddModalOpen && productToAdd && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-xl font-bold mb-1 text-slate-800">Entrada</h2>
            <form onSubmit={handleAddSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Quantidade
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    className="w-full p-2 border border-slate-300 rounded mt-1 text-slate-900"
                    value={addData.quantity}
                    onChange={(e) =>
                      setAddData({ ...addData, quantity: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Custo Total (R$)
                  </label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    className="w-full p-2 border border-slate-300 rounded mt-1 text-slate-900"
                    value={addData.total_cost}
                    onChange={(e) =>
                      setAddData({ ...addData, total_cost: e.target.value })
                    }
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Fornecedor
                </label>
                <input
                  required
                  type="text"
                  className="w-full p-2 border border-slate-300 rounded mt-1 text-slate-900"
                  value={addData.supplier_name}
                  onChange={(e) =>
                    setAddData({ ...addData, supplier_name: e.target.value })
                  }
                />
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg"
                >
                  Confirmar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isSaleModalOpen && productToSell && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-xl font-bold mb-1 text-slate-800">Saída</h2>
            <form onSubmit={handleSellSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Quantidade
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    max={productToSell.stock}
                    className="w-full p-2 border border-slate-300 rounded mt-1 text-slate-900"
                    value={saleData.quantity}
                    onChange={(e) =>
                      setSaleData({ ...saleData, quantity: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Vendedor
                  </label>
                  <input
                    required
                    type="text"
                    className="w-full p-2 border border-slate-300 rounded mt-1 text-slate-900"
                    value={saleData.seller_name}
                    onChange={(e) =>
                      setSaleData({ ...saleData, seller_name: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="pt-4 border-t border-slate-200 mt-4">
                <p className="text-sm font-bold text-slate-700 mb-3">Cliente</p>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Nome (Obrigatório)
                  </label>
                  <input
                    required
                    type="text"
                    className="w-full p-2 border border-slate-300 rounded text-slate-900"
                    value={saleData.customer_name}
                    onChange={(e) =>
                      setSaleData({
                        ...saleData,
                        customer_name: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsSaleModalOpen(false)}
                  className="flex-1 px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg"
                >
                  Confirmar Venda
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
