import { useState, useEffect } from 'react';
import { AlertCircle, User, Package, FileText, Users, X, Eye, Edit2, Plus, Search, Download } from 'lucide-react';
import * as XLSX from 'xlsx';
import { API_URL } from "../api";
export default function SupportTicketManagement() {
  const [view, setView] = useState('list'); // 'list', 'create', 'edit'
  const [formData, setFormData] = useState({
    sale_id: '',
    customer_id: '',
    model_id: '',
    issue_description: '',
    status: 'pending',
    assigned_to: '',
    resolved_by: '',
    resolved_remarks: '',
    resolved_at: ''
  });
  
  const [tickets, setTickets] = useState([]);
  const [filteredTickets, setFilteredTickets] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [sales, setSales] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [models, setModels] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchTickets();
    fetchSales();
    fetchCustomers();
    fetchModels();
    fetchUsers();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = tickets.filter(ticket => 
        ticket.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.issue_description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.status?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.support_id?.toString().includes(searchTerm) ||
        ticket.customer_phone?.toString().includes(searchTerm) ||
        ticket.phone?.toString().includes(searchTerm)
      );
      setFilteredTickets(filtered);
    } else {
      setFilteredTickets(tickets);
    }
  }, [searchTerm, tickets]);

  const fetchTickets = async () => {
    try {
      const response = await fetch(`${API_URL}/siruvai/support`);
      if (response.ok) {
        const data = await response.json();
        setTickets(data);
        setFilteredTickets(data);
      }
    } catch (error) {
      console.error('Error fetching tickets:', error);
    }
  };

  const fetchSales = async () => {
    try {
      const response = await fetch(`${API_URL}/siruvai/sales`);
      if (response.ok) {
        const data = await response.json();
        setSales(data);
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

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${API_URL}/siruvai/users`);
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const dataToSend = {
        sale_id: formData.sale_id ? parseInt(formData.sale_id) : null,
        customer_id: parseInt(formData.customer_id),
        model_id: formData.model_id ? parseInt(formData.model_id) : null,
        issue_description: formData.issue_description,
        status: formData.status,
        assigned_to: formData.assigned_to ? parseInt(formData.assigned_to) : null,
        resolved_by: formData.resolved_by ? parseInt(formData.resolved_by) : null,
        resolved_remarks: formData.resolved_remarks || null,
        resolved_at: formData.resolved_at || null
      };

      const response = await fetch(`${API_URL}/siruvai/support/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dataToSend)
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: 'Support ticket created successfully!' });
        handleClear();
        fetchTickets();
        setTimeout(() => setView('list'), 2000);
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to create support ticket' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Network error: ' + error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const updateData = {
        status: formData.status,
        resolved_remarks: formData.resolved_remarks || null,
        resolved_by: formData.resolved_by ? parseInt(formData.resolved_by) : null
      };

      const response = await fetch(`${API_URL}/siruvai/support/${selectedTicket.support_id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: 'Support ticket updated successfully!' });
        fetchTickets();
        setTimeout(() => setView('list'), 2000);
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to update support ticket' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Network error: ' + error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setFormData({
      sale_id: '',
      customer_id: '',
      model_id: '',
      issue_description: '',
      status: 'pending',
      assigned_to: '',
      resolved_by: '',
      resolved_remarks: '',
      resolved_at: ''
    });
    setSelectedTicket(null);
    setMessage({ type: '', text: '' });
  };

  const handleViewTicket = (ticket) => {
    setSelectedTicket(ticket);
    setView('view');
  };

  const handleEditTicket = (ticket) => {
    setSelectedTicket(ticket);
    setFormData({
      sale_id: ticket.sale_id || '',
      customer_id: ticket.customer_id || '',
      model_id: ticket.model_id || '',
      issue_description: ticket.issue_description || '',
      status: ticket.status || 'pending',
      assigned_to: ticket.assigned_to || '',
      resolved_by: ticket.resolved_by || '',
      resolved_remarks: ticket.resolved_remarks || '',
      resolved_at: ticket.resolved_at ? ticket.resolved_at.slice(0, 16) : ''
    });
    setView('edit');
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      in_progress: 'bg-blue-100 text-blue-800 border-blue-300',
      resolved: 'bg-green-100 text-green-800 border-green-300',
      closed: 'bg-gray-100 text-gray-800 border-gray-300'
    };
    return colors[status?.toLowerCase()] || 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const exportToExcel = () => {
    const dataToExport = filteredTickets.map(ticket => ({
      'Ticket ID': ticket.support_id,
      'Status': ticket.status,
      'Customer Name': ticket.customer_name,
      'Customer Phone': ticket.customer_phone || ticket.phone || 'N/A',
      'Sale ID': ticket.sale_id || 'N/A',
      'Brand': ticket.brand_name || 'N/A',
      'Product': ticket.product_name || 'N/A',
      'Model': ticket.model_name || 'N/A',
      'Issue Description': ticket.issue_description,
      'Assigned To': ticket.assigned_name || 'Not assigned',
      'Resolved By': ticket.resolved_name || 'Not resolved',
      'Resolved Remarks': ticket.resolved_remarks || 'N/A',
      'Created At': new Date(ticket.created_at).toLocaleString(),
      'Resolved At': ticket.resolved_at ? new Date(ticket.resolved_at).toLocaleString() : 'N/A'
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Support Tickets');
    
    const colWidths = [
      { wch: 10 }, // Ticket ID
      { wch: 12 }, // Status
      { wch: 20 }, // Customer Name
      { wch: 15 }, // Customer Phone
      { wch: 10 }, // Sale ID
      { wch: 15 }, // Brand
      { wch: 15 }, // Product
      { wch: 20 }, // Model
      { wch: 50 }, // Issue Description
      { wch: 20 }, // Assigned To
      { wch: 20 }, // Resolved By
      { wch: 40 }, // Resolved Remarks
      { wch: 20 }, // Created At
      { wch: 20 }  // Resolved At
    ];
    worksheet['!cols'] = colWidths;

    const fileName = `support_tickets_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  // LIST VIEW
  if (view === 'list') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-red-600 to-orange-600 p-8 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white bg-opacity-20 rounded-2xl backdrop-blur-sm">
                    <AlertCircle className="w-10 h-10" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold mb-1">Support Tickets</h1>
                    <p className="text-orange-100">Manage customer support tickets</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    handleClear();
                    setView('create');
                  }}
                  className="flex items-center gap-2 bg-white text-red-600 px-6 py-3 rounded-xl font-bold hover:bg-orange-50 transition-all transform hover:scale-105 shadow-lg"
                >
                  <Plus className="w-5 h-5" />
                  New Ticket
                </button>
              </div>
            </div>

            <div className="p-8">
              {/* Search Bar & Export */}
              <div className="mb-6 flex gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search by ID, customer name, phone number, status, or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
                  />
                </div>
                <button
                  onClick={exportToExcel}
                  disabled={filteredTickets.length === 0}
                  className="flex items-center gap-2 bg-green-600 text-white px-6 py-4 rounded-xl font-bold hover:bg-green-700 transition-all transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  title="Export to Excel"
                >
                  <Download className="w-5 h-5" />
                  Export
                </button>
              </div>

              {/* Tickets List */}
              <div className="space-y-4">
                {filteredTickets.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <AlertCircle className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p className="text-xl font-semibold">No tickets found</p>
                    <p className="text-sm mt-2">Create your first support ticket to get started</p>
                  </div>
                ) : (
                  filteredTickets.map(ticket => (
                    <div key={ticket.support_id} className="border-2 border-gray-200 rounded-xl p-6 hover:border-red-300 transition-all hover:shadow-lg">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <span className="text-sm font-bold text-gray-500">#{ticket.support_id}</span>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold border-2 ${getStatusColor(ticket.status)}`}>
                              {ticket.status?.toUpperCase()}
                            </span>
                            <span className="text-sm text-gray-500">
                              {new Date(ticket.created_at).toLocaleDateString()}
                            </span>
                          </div>
                          <h3 className="text-lg font-bold text-gray-800 mb-2">{ticket.customer_name}</h3>
                          <p className="text-gray-600 mb-3 line-clamp-2">{ticket.issue_description}</p>
                          <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                            {ticket.model_name && (
                              <span>📦 {ticket.brand_name} {ticket.model_name}</span>
                            )}
                            {ticket.assigned_name && (
                              <span>👤 Assigned: {ticket.assigned_name}</span>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2 ml-4">
                          <button
                            onClick={() => handleViewTicket(ticket)}
                            className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                            title="View Details"
                          >
                            <Eye className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleEditTicket(ticket)}
                            className="p-2 bg-orange-50 text-orange-600 rounded-lg hover:bg-orange-100 transition-colors"
                            title="Edit Ticket"
                          >
                            <Edit2 className="w-5 h-5" />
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

  // VIEW TICKET
  if (view === 'view' && selectedTicket) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-red-600 to-orange-600 p-8 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white bg-opacity-20 rounded-2xl backdrop-blur-sm">
                    <Eye className="w-10 h-10" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold mb-1">Ticket #{selectedTicket.support_id}</h1>
                    <p className="text-orange-100">View ticket details</p>
                  </div>
                </div>
                <button
                  onClick={() => setView('list')}
                  className="px-6 py-3 bg-white text-red-600 rounded-xl font-bold hover:bg-orange-50 transition-all"
                >
                  Back to List
                </button>
              </div>
            </div>

            <div className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-500 mb-1">Status</label>
                  <span className={`inline-block px-4 py-2 rounded-lg text-sm font-bold border-2 ${getStatusColor(selectedTicket.status)}`}>
                    {selectedTicket.status?.toUpperCase()}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-500 mb-1">Created At</label>
                  <p className="text-gray-800 font-medium">{new Date(selectedTicket.created_at).toLocaleString()}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-500 mb-1">Customer</label>
                  <p className="text-gray-800 font-medium">{selectedTicket.customer_name}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-500 mb-1">Model</label>
                  <p className="text-gray-800 font-medium">
                    {selectedTicket.brand_name} {selectedTicket.product_name} {selectedTicket.model_name}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-500 mb-1">Assigned To</label>
                  <p className="text-gray-800 font-medium">{selectedTicket.assigned_name || 'Not assigned'}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-500 mb-1">Resolved By</label>
                  <p className="text-gray-800 font-medium">{selectedTicket.resolved_name || 'Not resolved'}</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-500 mb-2">Issue Description</label>
                <div className="bg-gray-50 p-4 rounded-xl border-2 border-gray-200">
                  <p className="text-gray-800 whitespace-pre-wrap">{selectedTicket.issue_description}</p>
                </div>
              </div>

              {selectedTicket.resolved_remarks && (
                <div>
                  <label className="block text-sm font-semibold text-gray-500 mb-2">Resolution Remarks</label>
                  <div className="bg-green-50 p-4 rounded-xl border-2 border-green-200">
                    <p className="text-gray-800 whitespace-pre-wrap">{selectedTicket.resolved_remarks}</p>
                  </div>
                </div>
              )}

              {selectedTicket.resolved_at && (
                <div>
                  <label className="block text-sm font-semibold text-gray-500 mb-1">Resolved At</label>
                  <p className="text-gray-800 font-medium">{new Date(selectedTicket.resolved_at).toLocaleString()}</p>
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => handleEditTicket(selectedTicket)}
                  className="flex-1 bg-gradient-to-r from-red-600 to-orange-600 text-white py-4 px-6 rounded-xl font-bold text-lg hover:from-red-700 hover:to-orange-700 transition-all transform hover:scale-105 shadow-lg"
                >
                  Edit Ticket
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // CREATE/EDIT FORM
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-red-600 to-orange-600 p-8 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white bg-opacity-20 rounded-2xl backdrop-blur-sm">
                  {view === 'edit' ? <Edit2 className="w-10 h-10" /> : <Plus className="w-10 h-10" />}
                </div>
                <div>
                  <h1 className="text-3xl font-bold mb-1">
                    {view === 'edit' ? `Edit Ticket #${selectedTicket?.support_id}` : 'New Support Ticket'}
                  </h1>
                  <p className="text-orange-100">
                    {view === 'edit' ? 'Update ticket information' : 'Create a new customer support ticket'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  handleClear();
                  setView('list');
                }}
                className="px-6 py-3 bg-white text-red-600 rounded-xl font-bold hover:bg-orange-50 transition-all"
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
              {view === 'create' && (
                <>
                  <div className="border-b pb-6">
                    <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                      <User className="w-5 h-5 text-red-600" />
                      Customer & Sale Information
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
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all bg-white"
                        >
                          <option value="">Select Customer</option>
                          {customers.map(customer => (
                            <option key={customer.customer_id} value={customer.customer_id}>
                              {customer.name || customer.full_name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Sale Reference
                        </label>
                        <select
                          name="sale_id"
                          value={formData.sale_id}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all bg-white"
                        >
                          <option value="">Select Sale (Optional)</option>
                          {sales.map(sale => (
                            <option key={sale.sale_id} value={sale.sale_id}>
                              {sale.bill_no} - {sale.customer_name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="border-b pb-6">
                    <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                      <Package className="w-5 h-5 text-red-600" />
                      Product Information
                    </h2>
                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Model
                        </label>
                        <select
                          name="model_id"
                          value={formData.model_id}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all bg-white"
                        >
                          <option value="">Select Model (Optional)</option>
                          {models.map(model => (
                            <option key={model.model_id} value={model.model_id}>
                              {model.brand_name} - {model.product_name} - {model.model_name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="border-b pb-6">
                    <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                      <FileText className="w-5 h-5 text-red-600" />
                      Issue Details
                    </h2>
                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Issue Description <span className="text-red-500">*</span>
                        </label>
                        <textarea
                          name="issue_description"
                          value={formData.issue_description}
                          onChange={handleInputChange}
                          required
                          rows="5"
                          placeholder="Describe the issue in detail..."
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all resize-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Status <span className="text-red-500">*</span>
                        </label>
                        <select
                          name="status"
                          value={formData.status}
                          onChange={handleInputChange}
                          required
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all bg-white"
                        >
                          <option value="pending">Pending</option>
                          <option value="in_progress">In Progress</option>
                          <option value="resolved">Resolved</option>
                          <option value="closed">Closed</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="border-b pb-6">
                    <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                      <Users className="w-5 h-5 text-red-600" />
                      Assignment
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Assigned To
                        </label>
                        <select
                          name="assigned_to"
                          value={formData.assigned_to}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all bg-white"
                        >
                          <option value="">Select User (Optional)</option>
                          {users.map(user => (
                            <option key={user.user_id} value={user.user_id}>
                              {user.full_name || user.username}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Resolved By
                        </label>
                        <select
                          name="resolved_by"
                          value={formData.resolved_by}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all bg-white"
                        >
                          <option value="">Select User (Optional)</option>
                          {users.map(user => (
                            <option key={user.user_id} value={user.user_id}>
                              {user.full_name || user.username}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {view === 'edit' && (
                <div className="border-b pb-6">
                  <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-red-600" />
                    Update Ticket Status
                  </h2>
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Status <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="status"
                        value={formData.status}
                        onChange={handleInputChange}
                        required
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all bg-white"
                      >
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Resolved By <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="resolved_by"
                        value={formData.resolved_by}
                        onChange={handleInputChange}
                        required
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all bg-white"
                      >
                        <option value="">Select User</option>
                        {users.map(user => (
                          <option key={user.user_id} value={user.user_id}>
                            {user.full_name || user.username}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-red-600" />
                  Resolution Details
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Resolution Remarks
                    </label>
                    <textarea
                      name="resolved_remarks"
                      value={formData.resolved_remarks}
                      onChange={handleInputChange}
                      rows="4"
                      placeholder="Add resolution remarks (optional)..."
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all resize-none"
                    />
                  </div>
                  {view === 'create' && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Resolved At
                      </label>
                      <input
                        type="datetime-local"
                        name="resolved_at"
                        value={formData.resolved_at}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  onClick={view === 'edit' ? handleUpdate : handleSubmit}
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-red-600 to-orange-600 text-white py-4 px-6 rounded-xl font-bold text-lg hover:from-red-700 hover:to-orange-700 focus:outline-none focus:ring-4 focus:ring-red-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 shadow-lg"
                >
                  {loading ? (view === 'edit' ? 'Updating...' : 'Creating...') : (view === 'edit' ? 'Update Ticket' : 'Create Support Ticket')}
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