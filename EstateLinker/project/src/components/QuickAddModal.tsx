import React, { useState } from 'react';
import { X, User, Home, Calendar } from 'lucide-react';
import { Lead, Property, Booking } from '../types';

interface QuickAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddLead: (lead: Omit<Lead, 'id' | 'createdAt'>) => void;
  onAddProperty: (property: Omit<Property, 'id' | 'createdAt'>) => void;
  onAddBooking: (booking: Omit<Booking, 'id' | 'createdAt'>) => void;
  leads: Lead[];
  properties: Property[];
}

const QuickAddModal: React.FC<QuickAddModalProps> = ({
  isOpen,
  onClose,
  onAddLead,
  onAddProperty,
  onAddBooking,
  leads,
  properties,
}) => {
  const [activeTab, setActiveTab] = useState<'lead' | 'property' | 'booking'>('lead');
  
  const [leadForm, setLeadForm] = useState({
    name: '',
    email: '',
    phone: '',
    budget: '',
    propertyType: 'House',
    location: '',
    status: 'new' as Lead['status'],
    notes: '',
  });

  const [propertyForm, setPropertyForm] = useState({
    title: '',
    type: 'House',
    price: 0,
    location: '',
    bedrooms: 2,
    bathrooms: 1,
    sqft: 1000,
    status: 'available' as Property['status'],
    images: ['https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg'],
    description: '',
  });

  const [bookingForm, setBookingForm] = useState({
    leadId: '',
    propertyId: '',
    date: '',
    time: '10:00',
    status: 'scheduled' as Booking['status'],
    notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (activeTab === 'lead') {
      onAddLead(leadForm);
      setLeadForm({
        name: '',
        email: '',
        phone: '',
        budget: '',
        propertyType: 'House',
        location: '',
        status: 'new',
        notes: '',
      });
    } else if (activeTab === 'property') {
      onAddProperty(propertyForm);
      setPropertyForm({
        title: '',
        type: 'House',
        price: 0,
        location: '',
        bedrooms: 2,
        bathrooms: 1,
        sqft: 1000,
        status: 'available',
        images: ['https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg'],
        description: '',
      });
    } else if (activeTab === 'booking') {
      const lead = leads.find(l => l.id === bookingForm.leadId);
      const property = properties.find(p => p.id === bookingForm.propertyId);
      
      if (lead && property) {
        onAddBooking({
          ...bookingForm,
          leadName: lead.name,
          propertyTitle: property.title,
        });
        setBookingForm({
          leadId: '',
          propertyId: '',
          date: '',
          time: '10:00',
          status: 'scheduled',
          notes: '',
        });
      }
    }
    
    onClose();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.target instanceof HTMLInputElement) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Quick Add</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('lead')}
            className={`flex items-center space-x-2 px-6 py-3 text-sm font-medium border-b-2 ${
              activeTab === 'lead'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Add Lead</span>
          </button>
          <button
            onClick={() => setActiveTab('property')}
            className={`flex items-center space-x-2 px-6 py-3 text-sm font-medium border-b-2 ${
              activeTab === 'property'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Home className="w-4 h-4" />
            <span>Add Property</span>
          </button>
          <button
            onClick={() => setActiveTab('booking')}
            className={`flex items-center space-x-2 px-6 py-3 text-sm font-medium border-b-2 ${
              activeTab === 'booking'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Add Booking</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {activeTab === 'lead' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Full Name *"
                  value={leadForm.name}
                  onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })}
                  onKeyPress={handleKeyPress}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                <input
                  type="email"
                  placeholder="Email *"
                  value={leadForm.email}
                  onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })}
                  onKeyPress={handleKeyPress}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="tel"
                  placeholder="Phone *"
                  value={leadForm.phone}
                  onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
                  onKeyPress={handleKeyPress}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                <input
                  type="text"
                  placeholder="Budget (e.g., $300,000 - $500,000) *"
                  value={leadForm.budget}
                  onChange={(e) => setLeadForm({ ...leadForm, budget: e.target.value })}
                  onKeyPress={handleKeyPress}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <select
                  value={leadForm.propertyType}
                  onChange={(e) => setLeadForm({ ...leadForm, propertyType: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="House">House</option>
                  <option value="Apartment">Apartment</option>
                  <option value="Condo">Condo</option>
                  <option value="Townhouse">Townhouse</option>
                </select>
                <input
                  type="text"
                  placeholder="Preferred Location *"
                  value={leadForm.location}
                  onChange={(e) => setLeadForm({ ...leadForm, location: e.target.value })}
                  onKeyPress={handleKeyPress}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <textarea
                placeholder="Notes (optional)"
                value={leadForm.notes}
                onChange={(e) => setLeadForm({ ...leadForm, notes: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          )}

          {activeTab === 'property' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Property Title *"
                  value={propertyForm.title}
                  onChange={(e) => setPropertyForm({ ...propertyForm, title: e.target.value })}
                  onKeyPress={handleKeyPress}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                <select
                  value={propertyForm.type}
                  onChange={(e) => setPropertyForm({ ...propertyForm, type: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="House">House</option>
                  <option value="Apartment">Apartment</option>
                  <option value="Condo">Condo</option>
                  <option value="Townhouse">Townhouse</option>
                </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="number"
                  placeholder="Price *"
                  value={propertyForm.price || ''}
                  onChange={(e) => setPropertyForm({ ...propertyForm, price: Number(e.target.value) })}
                  onKeyPress={handleKeyPress}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                <input
                  type="text"
                  placeholder="Location *"
                  value={propertyForm.location}
                  onChange={(e) => setPropertyForm({ ...propertyForm, location: e.target.value })}
                  onKeyPress={handleKeyPress}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <input
                  type="number"
                  placeholder="Bedrooms"
                  value={propertyForm.bedrooms}
                  onChange={(e) => setPropertyForm({ ...propertyForm, bedrooms: Number(e.target.value) })}
                  onKeyPress={handleKeyPress}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="1"
                />
                <input
                  type="number"
                  placeholder="Bathrooms"
                  value={propertyForm.bathrooms}
                  onChange={(e) => setPropertyForm({ ...propertyForm, bathrooms: Number(e.target.value) })}
                  onKeyPress={handleKeyPress}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="1"
                />
                <input
                  type="number"
                  placeholder="Square Feet"
                  value={propertyForm.sqft || ''}
                  onChange={(e) => setPropertyForm({ ...propertyForm, sqft: Number(e.target.value) })}
                  onKeyPress={handleKeyPress}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <textarea
                placeholder="Property Description *"
                value={propertyForm.description}
                onChange={(e) => setPropertyForm({ ...propertyForm, description: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
          )}

          {activeTab === 'booking' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <select
                  value={bookingForm.leadId}
                  onChange={(e) => setBookingForm({ ...bookingForm, leadId: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Select Client *</option>
                  {leads.map((lead) => (
                    <option key={lead.id} value={lead.id}>
                      {lead.name} - {lead.email}
                    </option>
                  ))}
                </select>
                <select
                  value={bookingForm.propertyId}
                  onChange={(e) => setBookingForm({ ...bookingForm, propertyId: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Select Property *</option>
                  {properties.map((property) => (
                    <option key={property.id} value={property.id}>
                      {property.title} - {property.location}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="date"
                  value={bookingForm.date}
                  onChange={(e) => setBookingForm({ ...bookingForm, date: e.target.value })}
                  onKeyPress={handleKeyPress}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                <input
                  type="time"
                  value={bookingForm.time}
                  onChange={(e) => setBookingForm({ ...bookingForm, time: e.target.value })}
                  onKeyPress={handleKeyPress}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <textarea
                placeholder="Notes (optional)"
                value={bookingForm.notes}
                onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          )}

          <div className="flex justify-end space-x-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Add {activeTab === 'lead' ? 'Lead' : activeTab === 'property' ? 'Property' : 'Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuickAddModal;