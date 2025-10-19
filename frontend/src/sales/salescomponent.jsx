import { useState, useEffect } from 'react';
import { Upload, DollarSign, FileText, User, Shield, X, Eye, Plus, Search, Download } from 'lucide-react';
import * as XLSX from 'xlsx';
import { API_URL } from "../api";

export default function SalesManagement() {
  const [view, setView] = useState('list'); // 'list', 'create', 'view'
  const [formData, setFormData] = useState({
    bill_no: '',
    sale_date: '',
    customer_id: '',
    model_id: '',
    serial_no: '',
    quantity: '1',
    unit_price: '',
    subtotal: '',
    warranty_no: '',
    warranty_start: '',
    warranty_end: ''
  });
  
  const [sales, setSales] = useState([]);
  const [filteredSales, setFilteredSales] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSale, setSelectedSale] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [models, setModels] = useState([]);
  const [warrantyImage, setWarrantyImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchSales();
    fetchCustomers();
    fetchModels();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = sales.filter(sale => 
        sale.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sale.bill_no?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sale.warranty_no?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sale.customer_phone?.toString().includes(searchTerm) ||
        sale.phone?.toString().includes(searchTerm) ||
        sale.serial_no?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredSales(filtered);
    } else {
      setFilteredSales(sales);
    }
  }, [searchTerm, sales]);

  const fetchSales = async () => {
    try {
      const response = await fetch(`${API_URL}/siruvai/sales`);
      if (response.ok) {
        const data = await response.json();
        setSales(data);
        setFilteredSales(data);
      }
    } catch (error) {
      console.error('Error fetching sales:', error);
    }
  };

  const fetchCustomers = async () => {
    try {
      const response = await fetch(`${API_URL}/siruvai/customers`);
      if (response.ok) {
        const data = await response.json();
        setCustomers(data);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
    }
  };

  const fetchModels = async () => {
    try {
      const response = await fetch(`${API_URL}/siruvai/models`);
      if (response.ok) {
        const data = await response.json();
        setModels(data);
      }
    } catch (error) {
      console.error('Error fetching models:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const updated = { ...prev, [name]: value };
      
      if (name === 'quantity' || name === 'unit_price') {
        const qty = parseFloat(name === 'quantity' ? value : updated.quantity) || 0;
        const price = parseFloat(name === 'unit_price' ? value : updated.unit_price) || 0;
        updated.subtotal = (qty * price).toFixed(2);
      }
      
      return updated;
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
      if (!validTypes.includes(file.type)) {
        setMessage({ type: 'error', text: 'Only JPEG, PNG, and PDF files are allowed!' });
        return;
      }
      
      if (file.size > 5 * 1024 * 1024) {
        setMessage({ type: 'error', text: 'File size must be less than 5MB!' });
        return;
      }
      
      setWarrantyImage(file);
      
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result);
        };
        reader.readAsDataURL(file);
      } else {
        setImagePreview(null);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const formDataToSend = new FormData();
      
      Object.keys(formData).forEach(key => {
        if (formData[key]) {
          formDataToSend.append(key, formData[key]);
        }
      });
      
      if (warrantyImage) {
        formDataToSend.append('warranty_image', warrantyImage);
      }

      const response = await fetch(`${API_URL}/siruvai/sales/add`, {
        method: 'POST',
        body: formDataToSend
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: 'Sale created successfully!' });
        handleClear();
        fetchSales();
        setTimeout(() => setView('list'), 2000);
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to create sale' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Network error: ' + error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setFormData({
      bill_no: '',
      sale_date: '',
      customer_id: '',
      model_id: '',
      serial_no: '',
      quantity: '1',
      unit_price: '',
      subtotal: '',
      warranty_no: '',
      warranty_start: '',
      warranty_end: ''
    });
    setWarrantyImage(null);
    setImagePreview(null);
    setMessage({ type: '', text: '' });
  };

  const handleViewSale = (sale) => {
    setSelectedSale(sale);
    setView('view');
  };

  const exportToExcel = () => {
    const dataToExport = filteredSales.map(sale => ({
      'Sale ID': sale.sale_id,
      'Bill No': sale.bill_no,
      'Sale Date': new Date(sale.sale_date).toLocaleString(),
      'Customer Name': sale.customer_name,
      'Customer Phone': sale.customer_phone || sale.phone || 'N/A',
      'Brand': sale.brand_name || 'N/A',
      'Product': sale.product_name || 'N/A',
      'Model': sale.model_name || 'N/A',
      'Serial Number': sale.serial_no || 'N/A',
      'Quantity': sale.quantity,
      'Unit Price': sale.unit_price,
      'Subtotal': sale.subtotal,
      'Warranty Number': sale.warranty_no || 'N/A',
      'Warranty Start': sale.warranty_start ? new Date(sale.warranty_start).toLocaleString() : 'N/A',
      'Warranty End': sale.warranty_end ? new Date(sale.warranty_end).toLocaleString() : 'N/A'
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sales');
    
    const colWidths = [
      { wch: 10 }, { wch: 15 }, { wch: 20 }, { wch: 20 }, { wch: 15 },
      { wch: 15 }, { wch: 15 }, { wch: 20 }, { wch: 20 }, { wch: 10 },
      { wch: 12 }, { wch: 12 }, { wch: 20 }, { wch: 20 }, { wch: 20 }
    ];
    worksheet['!cols'] = colWidths;

    const fileName = `sales_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  // LIST VIEW
  if (view === 'list') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-600 py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-8 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white bg-opacity-20 rounded-2xl backdrop-blur-sm">
                    <FileText className="w-10 h-10" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold mb-1">Sales Records</h1>
                    <p className="text-purple-100">View and manage all sales transactions</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    handleClear();
                    setView('create');
                  }}
                  className="flex items-center gap-2 bg-white text-purple-600 px-6 py-3 rounded-xl font-bold hover:bg-purple-50 transition-all transform hover:scale-105 shadow-lg"
                >
                  <Plus className="w-5 h-5" />
                  New Sale
                </button>
              </div>
            </div>

            <div className="p-8">
              <div className="mb-6 flex gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search by customer name, phone, bill no, warranty no, or serial no..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  />
                </div>
                <button
                  onClick={exportToExcel}
                  disabled={filteredSales.length === 0}
                  className="flex items-center gap-2 bg-green-600 text-white px-6 py-4 rounded-xl font-bold hover:bg-green-700 transition-all transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  title="Export to Excel"
                >
                  <Download className="w-5 h-5" />
                  Export
                </button>
              </div>

              <div className="space-y-4">
                {filteredSales.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p className="text-xl font-semibold">No sales found</p>
                    <p className="text-sm mt-2">Create your first sale to get started</p>
                  </div>
                ) : (
                  filteredSales.map(sale => (
                    <div key={sale.sale_id} className="border-2 border-gray-200 rounded-xl p-6 hover:border-purple-300 transition-all hover:shadow-lg">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <span className="text-sm font-bold text-gray-500">#{sale.sale_id}</span>
                            <span className="px-3 py-1 rounded-full text-xs font-bold border-2 bg-purple-100 text-purple-800 border-purple-300">
                              {sale.bill_no}
                            </span>
                            <span className="text-sm text-gray-500">
                              {new Date(sale.sale_date).toLocaleDateString()}
                            </span>
                          </div>
                          <h3 className="text-lg font-bold text-gray-800 mb-2">{sale.customer_name}</h3>
                          <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-2">
                            {sale.model_name && (
                              <span>📦 {sale.brand_name} {sale.model_name}</span>
                            )}
                            {sale.serial_no && (
                              <span>🔢 SN: {sale.serial_no}</span>
                            )}
                            {sale.warranty_no && (
                              <span>🛡️ {sale.warranty_no}</span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 mt-3">
                            <span className="text-lg font-bold text-purple-600">
                              ${parseFloat(sale.subtotal).toFixed(2)}
                            </span>
                            <span className="text-sm text-gray-500">
                              Qty: {sale.quantity} × ${parseFloat(sale.unit_price).toFixed(2)}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <button
                            onClick={() => handleViewSale(sale)}
                            className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                            title="View Details"
                          >
                            <Eye className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // VIEW SALE
  if (view === 'view' && selectedSale) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-600 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-8 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white bg-opacity-20 rounded-2xl backdrop-blur-sm">
                    <Eye className="w-10 h-10" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold mb-1">Sale #{selectedSale.sale_id}</h1>
                    <p className="text-purple-100">{selectedSale.bill_no}</p>
                  </div>
                </div>
                <button
                  onClick={() => setView('list')}
                  className="px-6 py-3 bg-white text-purple-600 rounded-xl font-bold hover:bg-purple-50 transition-all"
                >
                  Back to List
                </button>
              </div>
            </div>

            <div className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-500 mb-1">Bill Number</label>
                  <p className="text-gray-800 font-medium">{selectedSale.bill_no}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-500 mb-1">Sale Date</label>
                  <p className="text-gray-800 font-medium">{new Date(selectedSale.sale_date).toLocaleString()}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-500 mb-1">Customer</label>
                  <p className="text-gray-800 font-medium">{selectedSale.customer_name}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-500 mb-1">Model</label>
                  <p className="text-gray-800 font-medium">
                    {selectedSale.brand_name} {selectedSale.product_name} {selectedSale.model_name}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-500 mb-1">Serial Number</label>
                  <p className="text-gray-800 font-medium">{selectedSale.serial_no || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-500 mb-1">Quantity</label>
                  <p className="text-gray-800 font-medium">{selectedSale.quantity}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-500 mb-1">Unit Price</label>
                  <p className="text-gray-800 font-medium">${parseFloat(selectedSale.unit_price).toFixed(2)}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-500 mb-1">Subtotal</label>
                  <p className="text-gray-800 font-bold text-lg text-purple-600">${parseFloat(selectedSale.subtotal).toFixed(2)}</p>
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-purple-600" />
                  Warranty Information
                </h3>
                <div className="grid grid-cols-2 gap-6">
                  <div className="col-span-2">
                    <label className="block text-sm font-semibold text-gray-500 mb-1">Warranty Number</label>
                    <p className="text-gray-800 font-medium">{selectedSale.warranty_no || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-500 mb-1">Warranty Start</label>
                    <p className="text-gray-800 font-medium">
                      {selectedSale.warranty_start ? new Date(selectedSale.warranty_start).toLocaleString() : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-500 mb-1">Warranty End</label>
                    <p className="text-gray-800 font-medium">
                      {selectedSale.warranty_end ? new Date(selectedSale.warranty_end).toLocaleString() : 'N/A'}
                    </p>
                  </div>
                </div>
                {selectedSale.warranty_image && (
                  <div className="mt-4">
                    <label className="block text-sm font-semibold text-gray-500 mb-2">Warranty Document</label>
                    <div className="bg-gray-50 p-4 rounded-xl border-2 border-gray-200">
                      {selectedSale.warranty_image.match(/\.(jpg|jpeg|png)$/i) ? (
                        <img 
                          src={`http://localhost:5000/${selectedSale.warranty_image.replace(/\\/g, '/')}`} 
                          alt="Warranty" 
                          className="max-w-full h-auto rounded-lg"
                        />
                      ) : (
                        <a 
                          href={`http://localhost:5000/${selectedSale.warranty_image.replace(/\\/g, '/')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-purple-600 hover:text-purple-700 font-semibold"
                        >
                          View Document
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // CREATE FORM
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-600 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-8 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white bg-opacity-20 rounded-2xl backdrop-blur-sm">
                  <Plus className="w-10 h-10" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold mb-1">New Sale Entry</h1>
                  <p className="text-purple-100">Record a new sales transaction</p>
                </div>
              </div>
              <button
                onClick={() => {
                  handleClear();
                  setView('list');
                }}
                className="px-6 py-3 bg-white text-purple-600 rounded-xl font-bold hover:bg-purple-50 transition-all"
              >
                Back to List
              </button>
            </div>
          </div>

          <div className="p-8">
            {message.text && (
              <div className={`mb-6 p-4 rounded-xl flex items-center justify-between ${
                message.type === 'success' 
                  ? 'bg-green-50 text-green-800 border-2 border-green-200' 
                  : 'bg-red-50 text-red-800 border-2 border-red-200'
              }`}>
                <span>{message.text}</span>
                <button onClick={() => setMessage({ type: '', text: '' })} className="ml-4">
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}

            <div className="space-y-8">
              <div className="border-b pb-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-purple-600" />
                  Bill Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Bill No <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="bill_no"
                      value={formData.bill_no}
                      onChange={handleInputChange}
                      required
                      placeholder="BILL-2025-001"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Sale Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="datetime-local"
                      name="sale_date"
                      value={formData.sale_date}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="border-b pb-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <User className="w-5 h-5 text-purple-600" />
                  Customer & Product Details
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Customer <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="customer_id"
                      value={formData.customer_id}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all bg-white"
                    >
                      <option value="">Select Customer</option>
                      {customers.map(customer => (
                        <option key={customer.customer_id} value={customer.customer_id}>
                          {customer.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Model
                    </label>
                    <select
                      name="model_id"
                      value={formData.model_id}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all bg-white"
                    >
                      <option value="">Select Model</option>
                      {models.map(model => (
                        <option key={model.model_id} value={model.model_id}>
                          {model.brand_name} - {model.product_name} - {model.model_name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Serial Number
                    </label>
                    <input
                      type="text"
                      name="serial_no"
                      value={formData.serial_no}
                      onChange={handleInputChange}
                      placeholder="SN123456789"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="border-b pb-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-purple-600" />
                  Pricing
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Quantity
                    </label>
                    <input
                      type="number"
                      name="quantity"
                      value={formData.quantity}
                      onChange={handleInputChange}
                      min="1"
                      placeholder="1"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Unit Price
                    </label>
                    <input
                      type="number"
                      name="unit_price"
                      value={formData.unit_price}
                      onChange={handleInputChange}
                      step="0.01"
                      min="0"
                      placeholder="10.00"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Subtotal
                    </label>
                    <input
                      type="number"
                      name="subtotal"
                      value={formData.subtotal}
                      readOnly
                      placeholder="10.00"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50 cursor-not-allowed font-semibold text-purple-600"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-purple-600" />
                  Warranty Details
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Warranty Number
                    </label>
                    <input
                      type="text"
                      name="warranty_no"
                      value={formData.warranty_no}
                      onChange={handleInputChange}
                      placeholder="WRN-2025-001"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Warranty Start
                    </label>
                    <input
                      type="datetime-local"
                      name="warranty_start"
                      value={formData.warranty_start}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Warranty End
                    </label>
                    <input
                      type="datetime-local"
                      name="warranty_end"
                      value={formData.warranty_end}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Warranty Image/Document
                  </label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-purple-400 transition-all bg-gray-50">
                    <div className="space-y-2 text-center">
                      {imagePreview ? (
                        <div className="mb-4">
                          <img src={imagePreview} alt="Preview" className="mx-auto h-40 w-auto rounded-lg shadow-lg" />
                          <button
                            type="button"
                            onClick={() => {
                              setWarrantyImage(null);
                              setImagePreview(null);
                            }}
                            className="mt-3 px-4 py-2 text-sm text-red-600 hover:text-red-700 font-semibold bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                          >
                            Remove Image
                          </button>
                        </div>
                      ) : warrantyImage ? (
                        <div className="mb-4">
                          <FileText className="mx-auto h-16 w-16 text-purple-500" />
                          <p className="text-sm font-medium text-gray-700 mt-2">{warrantyImage.name}</p>
                          <button
                            type="button"
                            onClick={() => setWarrantyImage(null)}
                            className="mt-3 px-4 py-2 text-sm text-red-600 hover:text-red-700 font-semibold bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                          >
                            Remove File
                          </button>
                        </div>
                      ) : (
                        <Upload className="mx-auto h-12 w-12 text-gray-400" />
                      )}
                      <div className="flex text-sm text-gray-600 justify-center">
                        <label className="relative cursor-pointer bg-white rounded-lg px-4 py-2 font-semibold text-purple-600 hover:text-purple-500 hover:bg-purple-50 transition-colors">
                          <span>{warrantyImage ? 'Change file' : 'Upload a file'}</span>
                          <input
                            type="file"
                            onChange={handleImageChange}
                            accept="image/jpeg,image/jpg,image/png,application/pdf"
                            className="sr-only"
                          />
                        </label>
                      </div>
                      <p className="text-xs text-gray-500">
                        PNG, JPG, PDF up to 5MB
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-4 px-6 rounded-xl font-bold text-lg hover:from-purple-700 hover:to-indigo-700 focus:outline-none focus:ring-4 focus:ring-purple-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 shadow-lg"
                >
                  {loading ? 'Creating Sale...' : 'Create Sale'}
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  className="px-8 py-4 border-2 border-gray-300 rounded-xl font-bold text-gray-700 hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-4 focus:ring-gray-200 transition-all"
                >
                  Clear
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}