import React, { useState } from 'react';
import { Calendar, Clock, Plus, Phone, Mail, MapPin, Filter } from 'lucide-react';
import { Booking, Lead, Property } from '../types';

interface BookingManagementProps {
  bookings: Booking[];
  leads: Lead[];
  properties: Property[];
  onAddBooking: (booking: Omit<Booking, 'id' | 'createdAt'>) => void;
  onUpdateBooking: (id: string, booking: Partial<Booking>) => void;
  onDeleteBooking: (id: string) => void;
}

const BookingManagement: React.FC<BookingManagementProps> = ({
  bookings,
  leads,
  properties,
  onAddBooking,
  onUpdateBooking,
  onDeleteBooking,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [formData, setFormData] = useState({
    leadId: '',
    propertyId: '',
    date: '',
    time: '',
    status: 'scheduled' as Booking['status'],
    notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lead = leads.find(l => l.id === formData.leadId);
    const property = properties.find(p => p.id === formData.propertyId);
    
    if (lead && property) {
      onAddBooking({
        ...formData,
        leadName: lead.name,
        propertyTitle: property.title,
      });
      setFormData({
        leadId: '',
        propertyId: '',
        date: '',
        time: '',
        status: 'scheduled',
        notes: '',
      });
      setShowAddModal(false);
    }
  };

  const handleBook = (leadId: string, propertyId: string) => {
    const lead = leads.find(l => l.id === leadId);
    const property = properties.find(p => p.id === propertyId);
    
    if (lead && property) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      onAddBooking({
        leadId,
        propertyId,
        leadName: lead.name,
        propertyTitle: property.title,
        date: tomorrow.toISOString().split('T')[0],
        time: '10:00',
        status: 'booked',
        notes: 'Quick booking from dashboard',
      });
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.target instanceof HTMLInputElement) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  const filteredBookings = bookings.filter(booking => 
    statusFilter === 'all' || booking.status === statusFilter
  );

  const availableLeads = leads.filter(lead => lead.status === 'qualified');
  const availableProperties = properties.filter(prop => prop.status === 'available');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-900">Booking Management</h2>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => {
              if (availableLeads.length > 0 && availableProperties.length > 0) {
                handleBook(availableLeads[0].id, availableProperties[0].id);
              }
            }}
            className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
            disabled={availableLeads.length === 0 || availableProperties.length === 0}
          >
            <Calendar className="w-4 h-4" />
            <span>Quick Book</span>
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Viewing</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-gray-500" />
          <span className="text-sm text-gray-600">Filter by status:</span>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">All Bookings</option>
          <option value="scheduled">Scheduled</option>
          <option value="booked">Booked</option>
          <option value="booked">Booked</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Bookings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredBookings.map((booking) => {
          const lead = leads.find(l => l.id === booking.leadId);
          const property = properties.find(p => p.id === booking.propertyId);
          
          return (
            <div key={booking.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <span className={`px-3 py-1 text-sm rounded-full ${
                  booking.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                  booking.status === 'booked' ? 'bg-purple-100 text-purple-800' :
                  booking.status === 'completed' ? 'bg-green-100 text-green-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {booking.status}
                </span>
                <button
                  onClick={() => onDeleteBooking(booking.id)}
                  className="text-gray-400 hover:text-red-600 text-sm"
                >
                  Cancel
                </button>
              </div>
              
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{booking.propertyTitle}</h3>
              
              <div className="space-y-2 mb-4">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(booking.date).toLocaleDateString()}</span>
                  <Clock className="w-4 h-4 ml-2" />
                  <span>{booking.time}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <span className="font-medium">Client:</span>
                  <span>{booking.leadName}</span>
                </div>
                {lead && (
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Mail className="w-3 h-3" />
                      <span>{lead.email}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Phone className="w-3 h-3" />
                      <span>{lead.phone}</span>
                    </div>
                  </div>
                )}
                {property && (
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <MapPin className="w-3 h-3" />
                    <span>{property.location}</span>
                  </div>
                )}
              </div>

              {booking.notes && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">{booking.notes}</p>
                </div>
              )}

              <div className="flex items-center justify-between mt-4">
                <span className="text-xs text-gray-500">
                  Created: {new Date(booking.createdAt).toLocaleDateString()}
                </span>
                <div className="flex space-x-2">
                  {booking.status === 'scheduled' && (
                    <button
                      onClick={() => onUpdateBooking(booking.id, { status: 'completed' })}
                      className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded hover:bg-green-200"
                    >
                      Mark Complete
                    </button>
                  )}
                  {booking.status === 'booked' && (
                    <button
                      onClick={() => onUpdateBooking(booking.id, { status: 'scheduled' })}
                      className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded hover:bg-blue-200"
                    >
                      Confirm Schedule
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredBookings.length === 0 && (
        <div className="text-center py-12">
          <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">
            {statusFilter === 'all' 
              ? 'No bookings yet. Schedule your first property viewing!' 
              : `No ${statusFilter} bookings found.`}
          </p>
          {availableLeads.length > 0 && availableProperties.length > 0 && (
            <button
              onClick={() => handleBook(availableLeads[0].id, availableProperties[0].id)}
              className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors"
            >
              Create Quick Booking
            </button>
          )}
        </div>
      )}

      {/* Add Booking Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Schedule Property Viewing</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <select
                value={formData.leadId}
                onChange={(e) => setFormData({ ...formData, leadId: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Select Client</option>
                {leads.map((lead) => (
                  <option key={lead.id} value={lead.id}>
                    {lead.name} - {lead.email}
                  </option>
                ))}
              </select>
              
              <select
                value={formData.propertyId}
                onChange={(e) => setFormData({ ...formData, propertyId: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Select Property</option>
                {properties.map((property) => (
                  <option key={property.id} value={property.id}>
                    {property.title} - {property.location}
                  </option>
                ))}
              </select>
              
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  onKeyPress={handleKeyPress}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                <input
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  onKeyPress={handleKeyPress}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as Booking['status'] })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="scheduled">Scheduled</option>
                <option value="booked">Booked</option>
              </select>
              
              <textarea
                placeholder="Notes (optional)"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setFormData({
                      leadId: '',
                      propertyId: '',
                      date: '',
                      time: '',
                      status: 'scheduled',
                      notes: '',
                    });
                  }}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Schedule Viewing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingManagement;