import React, { useState, useEffect } from "react";
import { Package, Plus, Search, Box, Tag, Hash, Layers } from "lucide-react";
import { API_URL } from "../api";

const PRODUCTS_ADD_URL = `${API_URL}/siruvai/products/add`;
const PRODUCTS_GET_URL = `${API_URL}/siruvai/products`;
const MODELS_ADD_URL = `${API_URL}/siruvai/models/add`;
const MODELS_GET_URL = `${API_URL}/siruvai/models`;
const BRANDS_URL = `${API_URL}/siruvai/brands`;

const ProductModelManager = () => {
  const [products, setProducts] = useState([]);
  const [models, setModels] = useState([]);
  const [brands, setBrands] = useState([]);
  
  const [productFormData, setProductFormData] = useState({
    product_name: ""
  });
  
  const [modelFormData, setModelFormData] = useState({
    model_name: "",
    brand_id: "",
    product_id: ""
  });
  
  // Debug: Log whenever modelFormData changes
  useEffect(() => {
    console.log("modelFormData updated:", modelFormData);
  }, [modelFormData]);
  
  const [loading, setLoading] = useState({ product: false, model: false });
  const [error, setError] = useState({ product: "", model: "" });
  const [searchTerm, setSearchTerm] = useState({ product: "", model: "" });
  const [successMessage, setSuccessMessage] = useState({ product: "", model: "" });

  useEffect(() => {
    fetchProducts();
    fetchModels();
    fetchBrands();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch(PRODUCTS_GET_URL);
      const data = await res.json();
      console.log("Fetched products:", data);
      setProducts(data);
    } catch (err) {
      console.error("Error fetching products:", err);
    }
  };

  const fetchModels = async () => {
    try {
      const res = await fetch(MODELS_GET_URL);
      const data = await res.json();
      setModels(data);
    } catch (err) {
      console.error("Error fetching models:", err);
    }
  };

  const fetchBrands = async () => {
    try {
      const res = await fetch(BRANDS_URL);
      const data = await res.json();
      console.log("Fetched brands:", data);
      setBrands(data);
    } catch (err) {
      console.error("Error fetching brands:", err);
    }
  };

  const handleProductChange = (e) => {
    setProductFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError(prev => ({ ...prev, product: "" }));
  };

  const handleModelChange = (e) => {
    const { name, value } = e.target;
    console.log("=== DROPDOWN CHANGE ===");
    console.log("Event target name:", name);
    console.log("Event target value:", value);
    console.log("Type of value:", typeof value);
    
    setModelFormData(prev => {
      const newData = { ...prev, [name]: value };
      console.log("Previous state:", prev);
      console.log("New state will be:", newData);
      return newData;
    });
    setError(prev => ({ ...prev, model: "" }));
  };

  const handleAddProduct = async () => {
    const { product_name } = productFormData;

    if (!product_name.trim()) {
      setError(prev => ({ ...prev, product: "Product name is required." }));
      return;
    }

    setLoading(prev => ({ ...prev, product: true }));
    try {
      const payload = { product_name: product_name.trim() };

      const res = await fetch(PRODUCTS_ADD_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        setProductFormData({ product_name: "" });
        setSuccessMessage(prev => ({ ...prev, product: "Product added successfully!" }));
        setTimeout(() => setSuccessMessage(prev => ({ ...prev, product: "" })), 3000);
        fetchProducts();
      } else {
        setError(prev => ({ ...prev, product: data.error || "Failed to add product." }));
      }
    } catch (err) {
      console.error("Error adding product:", err);
      setError(prev => ({ ...prev, product: "Error adding product. Check console for details." }));
    } finally {
      setLoading(prev => ({ ...prev, product: false }));
    }
  };

  const handleAddModel = async () => {
    const { model_name, brand_id, product_id } = modelFormData;

    console.log("=== MODEL FORM SUBMISSION ===");
    console.log("Current modelFormData state:", modelFormData);
    console.log("Form data before validation:", { model_name, brand_id, product_id });
    console.log("Types:", {
      model_name: typeof model_name,
      brand_id: typeof brand_id,
      product_id: typeof product_id
    });

    if (!model_name || !model_name.trim()) {
      setError(prev => ({ ...prev, model: "Model name is required." }));
      return;
    }

    if (!brand_id || brand_id === "") {
      setError(prev => ({ ...prev, model: "Brand is required." }));
      return;
    }

    if (!product_id || product_id === "") {
      setError(prev => ({ ...prev, model: "Product is required." }));
      return;
    }

    setLoading(prev => ({ ...prev, model: true }));
    try {
      const brandIdNum = parseInt(brand_id, 10);
      const productIdNum = parseInt(product_id, 10);
      
      console.log("Parsed IDs:", { brandIdNum, productIdNum });
      console.log("Are they valid numbers?", { 
        brandValid: !isNaN(brandIdNum) && brandIdNum > 0,
        productValid: !isNaN(productIdNum) && productIdNum > 0
      });
      
      if (isNaN(brandIdNum) || isNaN(productIdNum) || brandIdNum <= 0 || productIdNum <= 0) {
        setError(prev => ({ ...prev, model: `Invalid brand or product ID. Brand: ${brand_id}, Product: ${product_id}` }));
        setLoading(prev => ({ ...prev, model: false }));
        return;
      }
      
      const payload = {
        brand_id: brandIdNum,
        product_id: productIdNum,
        model_name: model_name.trim()
      };

      console.log("Sending payload:", payload);
      console.log("Stringified payload:", JSON.stringify(payload));

      const res = await fetch(MODELS_ADD_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      console.log("Response status:", res.status);
      console.log("Response data:", data);
      
      if (res.ok) {
        setModelFormData({ model_name: "", brand_id: "", product_id: "" });
        setSuccessMessage(prev => ({ ...prev, model: "Model added successfully!" }));
        setTimeout(() => setSuccessMessage(prev => ({ ...prev, model: "" })), 3000);
        fetchModels();
      } else {
        const errorMsg = data.error || data.message || JSON.stringify(data) || "Failed to add model.";
        console.error("Error from server:", errorMsg);
        setError(prev => ({ ...prev, model: errorMsg }));
      }
    } catch (err) {
      console.error("Error adding model:", err);
      setError(prev => ({ ...prev, model: "Error adding model. Check console for details." }));
    } finally {
      setLoading(prev => ({ ...prev, model: false }));
    }
  };

  const handleProductKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleAddProduct();
    }
  };

  const handleModelKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleAddModel();
    }
  };

  const filteredProducts = products.filter((p) =>
    p.product_name.toLowerCase().includes(searchTerm.product.toLowerCase())
  );

  const filteredModels = models.filter((m) =>
    m.model_name.toLowerCase().includes(searchTerm.model.toLowerCase())
  );

  const getBrandName = (brandId) => {
    const brand = brands.find(b => b.id === brandId);
    return brand ? brand.brand_name : `Brand ID: ${brandId}`;
  };

  const getProductName = (productId) => {
    const product = products.find(p => p.id === productId);
    return product ? product.product_name : `Product ID: ${productId}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg mb-4">
            <Package className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            Product & Model Management
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Add Product Form */}
          <div className="bg-white shadow-xl rounded-2xl p-8 border border-gray-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Plus className="w-5 h-5 text-blue-600" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-800">Add New Product</h2>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Box className="w-4 h-4" />
                  Product Name *
                </label>
                <input
                  type="text"
                  name="product_name"
                  placeholder="Enter product name"
                  value={productFormData.product_name}
                  onChange={handleProductChange}
                  onKeyPress={handleProductKeyPress}
                  className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
              </div>

              <div className="flex flex-col gap-4 pt-2">
                <button
                  onClick={handleAddProduct}
                  disabled={loading.product}
                  className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-8 py-3 rounded-xl font-medium transition duration-200 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  {loading.product ? "Adding..." : "Add Product"}
                </button>
                
                {error.product && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-xl text-sm">
                    {error.product}
                  </div>
                )}
                
                {successMessage.product && (
                  <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-2 rounded-xl text-sm">
                    {successMessage.product}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Add Model Form */}
          <div className="bg-white shadow-xl rounded-2xl p-8 border border-gray-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Plus className="w-5 h-5 text-purple-600" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-800">Add New Model</h2>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Layers className="w-4 h-4" />
                  Model Name *
                </label>
                <input
                  type="text"
                  name="model_name"
                  placeholder="Enter model name"
                  value={modelFormData.model_name}
                  onChange={handleModelChange}
                  onKeyPress={handleModelKeyPress}
                  className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Tag className="w-4 h-4" />
                  Brand *
                </label>
                <select
                  name="brand_id"
                  value={modelFormData.brand_id}
                  onChange={handleModelChange}
                  className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition bg-white"
                >
                  <option value="">Select a brand</option>
                  {brands.map((b) => {
                    console.log("Rendering brand option:", b);
                    return (
                      <option key={b.id} value={b.id || b.brand_id}>
                        {b.brand_name}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Box className="w-4 h-4" />
                  Product *
                </label>
                <select
                  name="product_id"
                  value={modelFormData.product_id}
                  onChange={handleModelChange}
                  className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition bg-white"
                >
                  <option value="">Select a product</option>
                  {products.map((p) => {
                    console.log("Rendering product option:", p);
                    return (
                      <option key={p.id} value={p.id || p.product_id}>
                        {p.product_name}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="flex flex-col gap-4 pt-2">
                <button
                  onClick={handleAddModel}
                  disabled={loading.model}
                  className="bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white px-8 py-3 rounded-xl font-medium transition duration-200 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  {loading.model ? "Adding..." : "Add Model"}
                </button>
                
                {error.model && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-xl text-sm">
                    {error.model}
                  </div>
                )}
                
                {successMessage.model && (
                  <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-2 rounded-xl text-sm">
                    {successMessage.model}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Products List */}
          <div className="bg-white shadow-xl rounded-2xl p-8 border border-gray-100">
            <div className="flex flex-col gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-100 rounded-lg">
                  <Package className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-semibold text-gray-800">Products</h2>
                  <p className="text-sm text-gray-500">{filteredProducts.length} products found</p>
                </div>
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm.product}
                  onChange={(e) => setSearchTerm(prev => ({ ...prev, product: e.target.value }))}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition w-full"
                />
              </div>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((p) => (
                  <div
                    key={p.id}
                    className="bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-xl p-4 hover:shadow-md hover:border-blue-300 transition duration-200"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white rounded-lg shadow-sm">
                        <Box className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">{p.product_name}</h3>
                        <p className="text-xs text-gray-500">ID: {p.id}</p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">No products found</p>
                </div>
              )}
            </div>
          </div>

          {/* Models List */}
          <div className="bg-white shadow-xl rounded-2xl p-8 border border-gray-100">
            <div className="flex flex-col gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Layers className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-semibold text-gray-800">Models</h2>
                  <p className="text-sm text-gray-500">{filteredModels.length} models found</p>
                </div>
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search models..."
                  value={searchTerm.model}
                  onChange={(e) => setSearchTerm(prev => ({ ...prev, model: e.target.value }))}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition w-full"
                />
              </div>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {filteredModels.length > 0 ? (
                filteredModels.map((m) => (
                  <div
                    key={m.id}
                    className="bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-xl p-4 hover:shadow-md hover:border-purple-300 transition duration-200"
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-white rounded-lg shadow-sm">
                        <Layers className="w-5 h-5 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800">{m.model_name}</h3>
                        <div className="space-y-1 mt-2">
                          <div className="flex items-center gap-2 text-sm">
                            <Box className="w-3 h-3 text-blue-600" />
                            <span className="text-gray-600">{getProductName(m.product_id)}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Tag className="w-3 h-3 text-indigo-600" />
                            <span className="text-gray-600">{getBrandName(m.brand_id)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <Layers className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">No models found</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductModelManager;