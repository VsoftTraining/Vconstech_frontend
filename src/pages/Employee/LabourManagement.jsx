import React, { useState, useEffect } from 'react'
import { Plus, X, IndianRupee, User, Phone, MapPin, Calendar, Loader2, Edit2, FileText } from 'lucide-react'
import labourApi from '../../api/labourAPI'
import costCalculationService from '../../api/costCalculationService'
import EmployeeNavbar from '../../components/Employee/EmployeeNavbar'

const LabourManagement = () => {
  const [labourers, setLabourers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [showEditForm, setShowEditForm] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [selectedLabour, setSelectedLabour] = useState(null)
  const [projects, setProjects] = useState([])

  const [newLabour, setNewLabour] = useState({
    name: '',
    phone: '',
    address: '',
    projectId: ''
  })

  const [editLabour, setEditLabour] = useState({
    id: null,
    name: '',
    phone: '',
    address: ''
  })
  
  const [payment, setPayment] = useState({
    amount: '',
    date: new Date().toISOString().split('T')[0]
  })

  // Fetch projects from the same source as Project Management
  const loadProjects = async () => {
    try {
      const enrichedProjects = await costCalculationService.getAllProjectsWithSpent()
      
      // Transform to match the format needed for dropdown
      const transformedProjects = enrichedProjects.map((project) => ({
        id: project.projectId,
        dbId: project.id,
        name: project.name,
        client: project.clientName,
      }))
      
      setProjects(transformedProjects)
    } catch (error) {
      console.error('Failed to fetch projects:', error)
    }
  }

  const fetchLabourers = async () => {
    try {
      setLoading(true)
      const data = await labourApi.getAllLabourers()
      if (data.success) {
        setLabourers(data.data)
      }
    } catch (error) {
      console.error('Failed to fetch labourers:', error)
      alert('Failed to load labourers: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLabourers()
    loadProjects()
  }, [])

  const handleAddLabour = async () => {
    if (!newLabour.name || !newLabour.phone || !newLabour.projectId) {
      alert('Please fill in all required fields')
      return
    }

    try {
      const data = await labourApi.createLabourer(newLabour)
      
      if (data.success) {
        await fetchLabourers()
        setNewLabour({ name: '', phone: '', address: '', projectId: '' })
        setShowAddForm(false)
        alert('Labourer added successfully!')
      }
    } catch (error) {
      alert('Failed to add labourer: ' + error.message)
    }
  }

  const openEditForm = (labour) => {
    setEditLabour({
      id: labour.id,
      name: labour.name,
      phone: labour.phone,
      address: labour.address || ''
    })
    setShowEditForm(true)
  }

  const handleUpdateLabour = async () => {
    if (!editLabour.name || !editLabour.phone) {
      alert('Please fill in all required fields')
      return
    }

    try {
      const data = await labourApi.updateLabourer(editLabour.id, {
        name: editLabour.name,
        phone: editLabour.phone,
        address: editLabour.address
      })
      
      if (data.success) {
        await fetchLabourers()
        setEditLabour({ id: null, name: '', phone: '', address: '' })
        setShowEditForm(false)
        alert('Labourer updated successfully!')
      }
    } catch (error) {
      alert('Failed to update labourer: ' + error.message)
    }
  }

  const handleAddPayment = async () => {
    if (!payment.amount || !selectedLabour) {
      alert('Please enter a valid amount')
      return
    }

    try {
      const data = await labourApi.addPayment(selectedLabour.id, payment)
      
      if (data.success) {
        await fetchLabourers()
        setPayment({ amount: '', date: new Date().toISOString().split('T')[0] })
        setShowPaymentModal(false)
        setSelectedLabour(null)
        alert('Payment added successfully!')
      }
    } catch (error) {
      alert('Failed to add payment: ' + error.message)
    }
  }

  const openPaymentModal = (labour) => {
    setSelectedLabour(labour)
    setShowPaymentModal(true)
  }

  const deleteLabour = async (id) => {
    if (window.confirm('Are you sure you want to delete this labourer? This will also delete all their payment records.')) {
      try {
        const data = await labourApi.deleteLabourer(id)
        
        if (data.success) {
          await fetchLabourers()
          alert('Labourer deleted successfully!')
        }
      } catch (error) {
        alert('Failed to delete labourer: ' + error.message)
      }
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-yellow-600" size={48} />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <nav className="fixed top-0 left-0 right-0 z-50 h-16">
        <EmployeeNavbar />
      </nav>
      <div className="max-w-8xl pt-25 mx-auto">
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Labour Management</h1>
              <p className="text-gray-600 mt-1">Manage labourers and track daily payments</p>
            </div>
            <button
              onClick={() => setShowAddForm(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-yellow-400 to-yellow-500 text-black px-4 py-2 rounded-lg hover:from-yellow-500 hover:to-yellow-600 transition font-medium"
            >
              <Plus size={20} />
              Add Labour
            </button>
          </div>
        </div>

        {/* Add Labour Modal */}
        {showAddForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-hidden flex flex-col">
              {/* Header */}
              <div className="flex justify-between items-center p-6 border-b border-gray-200">
                <h2 className="text-2xl font-bold text-gray-900">Add New Labour</h2>
                <button 
                  onClick={() => {
                    setShowAddForm(false);
                    setNewLabour({
                      name: '',
                      phone: '',
                      address: '',
                      projectId: ''
                    });
                  }} 
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={24} />
                </button>
              </div>
              
              {/* Scrollable Content */}
              <div className="overflow-y-auto flex-1 p-6">
                <div className="space-y-4">
                  {/* Name Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Name *
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 text-gray-400" size={20} />
                      <input
                        type="text"
                        value={newLabour.name}
                        onChange={(e) => setNewLabour({ ...newLabour, name: e.target.value })}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                        placeholder="Enter name"
                        required
                      />
                    </div>
                  </div>

                  {/* Phone Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone Number *
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 text-gray-400" size={20} />
                      <input
                        type="tel"
                        value={newLabour.phone}
                        onChange={(e) => setNewLabour({ ...newLabour, phone: e.target.value })}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                        placeholder="Enter phone number"
                        required
                      />
                    </div>
                  </div>

                  {/* Project Assignment Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Projects *
                    </label>
                    <div className="relative">
                      <FileText className="absolute left-3 top-3 text-gray-400 pointer-events-none" size={20} />
                      <select
                        value={newLabour.projectId || ''}
                        onChange={(e) => setNewLabour({ ...newLabour, projectId: e.target.value })}
                        className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent appearance-none bg-white cursor-pointer"
                      >
                        <option value="">Select a project</option>
                        {projects && projects.length > 0 ? (
                          projects.map((project) => (
                            <option key={project.id} value={project.dbId}>
                              {project.name} - {project.client}
                            </option>
                          ))
                        ) : (
                          <option value="" disabled>No projects available</option>
                        )}
                      </select>
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                    {newLabour.projectId && projects && (
                      <p className="mt-2 text-sm text-gray-600 flex items-center gap-1">
                        <span className="text-gray-500">Selected:</span>
                        <span className="font-medium text-gray-900">
                          {projects.find(p => p.dbId === parseInt(newLabour.projectId))?.name || 
                           projects.find(p => p.dbId === newLabour.projectId)?.name}
                        </span>
                      </p>
                    )}
                  </div>

                  {/* Address Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Address
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 text-gray-400" size={20} />
                      <textarea
                        value={newLabour.address}
                        onChange={(e) => setNewLabour({ ...newLabour, address: e.target.value })}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent resize-none"
                        placeholder="Enter address"
                        rows="3"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer with Buttons */}
              <div className="border-t border-gray-200 p-6">
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setShowAddForm(false);
                      setNewLabour({
                        name: '',
                        phone: '',
                        address: '',
                        projectId: ''
                      });
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddLabour}
                    disabled={!newLabour.name || !newLabour.phone || !newLabour.projectId}
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-yellow-400 to-yellow-500 text-black rounded-lg hover:from-yellow-500 hover:to-yellow-600 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Add Labour
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Edit Labour Modal */}
        {showEditForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-900">Edit Labour Details</h2>
                <button onClick={() => setShowEditForm(false)} className="text-gray-500 hover:text-gray-700">
                  <X size={24} />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 text-gray-400" size={20} />
                    <input
                      type="text"
                      value={editLabour.name}
                      onChange={(e) => setEditLabour({ ...editLabour, name: e.target.value })}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="Enter name"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 text-gray-400" size={20} />
                    <input
                      type="tel"
                      value={editLabour.phone}
                      onChange={(e) => setEditLabour({ ...editLabour, phone: e.target.value })}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="Enter phone number"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 text-gray-400" size={20} />
                    <textarea
                      value={editLabour.address}
                      onChange={(e) => setEditLabour({ ...editLabour, address: e.target.value })}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="Enter address"
                      rows="3"
                    />
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => setShowEditForm(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleUpdateLabour}
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-yellow-400 to-yellow-500 text-black rounded-lg hover:from-yellow-500 hover:to-yellow-600 transition font-medium"
                  >
                    Update Labour
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Payment Modal */}
        {showPaymentModal && selectedLabour && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-900">Add Payment</h2>
                <button
                  onClick={() => {
                    setShowPaymentModal(false)
                    setSelectedLabour(null)
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={24} />
                </button>
              </div>
              <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Labour Name</p>
                <p className="font-semibold text-gray-900">{selectedLabour.name}</p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹) *</label>
                  <div className="relative">
                    <IndianRupee className="absolute left-3 top-3 text-gray-400" size={20} />
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={payment.amount}
                      onChange={(e) => setPayment({ ...payment, amount: e.target.value })}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="Enter amount"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 text-gray-400" size={20} />
                    <input
                      type="date"
                      value={payment.date}
                      onChange={(e) => setPayment({ ...payment, date: e.target.value })}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => {
                      setShowPaymentModal(false)
                      setSelectedLabour(null)
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddPayment}
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-yellow-400 to-yellow-500 text-black rounded-lg hover:from-yellow-500 hover:to-yellow-600 transition font-medium"
                  >
                    Add Payment
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Labour Cards */}
        {labourers.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <User className="mx-auto text-gray-300 mb-4" size={64} />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Labourers Yet</h3>
            <p className="text-gray-600 mb-6">Get started by adding your first labourer</p>
            <button
              onClick={() => setShowAddForm(true)}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-yellow-400 to-yellow-500 text-black px-6 py-3 rounded-lg hover:from-yellow-500 hover:to-yellow-600 transition font-medium"
            >
              <Plus size={20} />
              Add First Labour
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {labourers.map((labour) => (
              <div key={labour.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900">{labour.name}</h3>
                    <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                      <Phone size={14} />
                      {labour.phone}
                    </p>
                    {labour.address && (
                      <p className="text-sm text-gray-600 flex items-start gap-1 mt-1">
                        <MapPin size={14} className="mt-0.5" />
                        <span className="line-clamp-2">{labour.address}</span>
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditForm(labour)}
                      className="text-blue-500 hover:text-blue-700 transition"
                      title="Edit labour details"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      onClick={() => deleteLabour(labour.id)}
                      className="text-red-500 hover:text-red-700 transition"
                      title="Delete labour"
                    >
                      <X size={20} />
                    </button>
                  </div>
                </div>
                
                <div className="bg-green-50 rounded-lg p-4 mb-4">
                  <p className="text-sm text-gray-600">Total Paid</p>
                  <p className="text-2xl font-bold text-green-600 flex items-center gap-1">
                    <IndianRupee size={20} />
                    {labour.totalPaid?.toFixed(2) || '0.00'}
                  </p>
                </div>
                
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Recent Payments</p>
                  {!labour.payments || labour.payments.length === 0 ? (
                    <p className="text-sm text-gray-500 italic">No payments yet</p>
                  ) : (
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {labour.payments.slice(0, 5).map((p) => (
                        <div key={p.id} className="flex justify-between text-sm bg-gray-50 p-2 rounded">
                          <span className="text-gray-600">{new Date(p.date).toLocaleDateString()}</span>
                          <span className="font-semibold text-gray-900">₹{p.amount.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                <button
                  onClick={() => openPaymentModal(labour)}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-yellow-400 to-yellow-500 text-black px-4 py-2 rounded-lg hover:from-yellow-500 hover:to-yellow-600 transition font-medium"
                >
                  <Plus size={18} />
                  Add Payment
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default LabourManagement