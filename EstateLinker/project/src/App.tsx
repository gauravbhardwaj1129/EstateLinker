import React, { useState } from 'react';
import Layout from './components/Layout';
import QuickAddModal from './components/QuickAddModal';
import Dashboard from './components/Dashboard';
import LeadManagement from './components/LeadManagement';
import PropertyManagement from './components/PropertyManagement';
import AIChat from './components/AIChat';
import BookingManagement from './components/BookingManagement';
import { Lead, Property, Booking } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  
  // State management with localStorage persistence
  const [leads, setLeads] = useLocalStorage<Lead[]>('estatelinker_leads', [
    {
      id: '1',
      name: 'John Smith',
      email: 'john.smith@email.com',
      phone: '+1 (555) 123-4567',
      budget: '$300,000 - $500,000',
      propertyType: 'House',
      location: 'Downtown',
      status: 'qualified',
      createdAt: '2024-01-15T10:30:00.000Z',
      notes: 'Looking for a family home with good schools nearby'
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      email: 'sarah.j@email.com',
      phone: '+1 (555) 987-6543',
      budget: '$150,000 - $250,000',
      propertyType: 'Apartment',
      location: 'Midtown',
      status: 'new',
      createdAt: '2024-01-14T14:20:00.000Z',
      notes: 'First-time buyer, needs guidance'
    }
  ]);
  
  const [properties, setProperties] = useLocalStorage<Property[]>('estatelinker_properties', [
    {
      id: '1',
      title: 'Modern Family Home',
      type: 'House',
      price: 450000,
      location: 'Downtown Oakville',
      bedrooms: 4,
      bathrooms: 3,
      sqft: 2500,
      status: 'available',
      images: ['https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg'],
      description: 'Beautiful modern family home with spacious rooms and a large backyard. Perfect for families with children.',
      createdAt: '2024-01-10T08:00:00.000Z'
    },
    {
      id: '2',
      title: 'Luxury Downtown Condo',
      type: 'Condo',
      price: 320000,
      location: 'Downtown Core',
      bedrooms: 2,
      bathrooms: 2,
      sqft: 1200,
      status: 'available',
      images: ['https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg'],
      description: 'Stunning luxury condo with panoramic city views. Premium finishes throughout.',
      createdAt: '2024-01-12T12:00:00.000Z'
    }
  ]);
  
  const [bookings, setBookings] = useLocalStorage<Booking[]>('estatelinker_bookings', [
    {
      id: '1',
      leadId: '1',
      propertyId: '1',
      leadName: 'John Smith',
      propertyTitle: 'Modern Family Home',
      date: '2024-01-20',
      time: '14:00',
      status: 'scheduled',
      notes: 'Client specifically interested in the backyard space',
      createdAt: '2024-01-15T15:30:00.000Z'
    }
  ]);

  // Lead management functions
  const handleAddLead = (leadData: Omit<Lead, 'id' | 'createdAt'>) => {
    const newLead: Lead = {
      ...leadData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    setLeads(prev => [...prev, newLead]);
  };

  const handleUpdateLead = (id: string, updates: Partial<Lead>) => {
    setLeads(prev => prev.map(lead => 
      lead.id === id ? { ...lead, ...updates } : lead
    ));
  };

  const handleDeleteLead = (id: string) => {
    setLeads(prev => prev.filter(lead => lead.id !== id));
    setBookings(prev => prev.filter(booking => booking.leadId !== id));
  };

  // Property management functions
  const handleAddProperty = (propertyData: Omit<Property, 'id' | 'createdAt'>) => {
    const newProperty: Property = {
      ...propertyData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    setProperties(prev => [...prev, newProperty]);
  };

  const handleUpdateProperty = (id: string, updates: Partial<Property>) => {
    setProperties(prev => prev.map(property => 
      property.id === id ? { ...property, ...updates } : property
    ));
  };

  const handleDeleteProperty = (id: string) => {
    setProperties(prev => prev.filter(property => property.id !== id));
    setBookings(prev => prev.filter(booking => booking.propertyId !== id));
  };

  // Booking management functions
  const handleAddBooking = (bookingData: Omit<Booking, 'id' | 'createdAt'>) => {
    const newBooking: Booking = {
      ...bookingData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    setBookings(prev => [...prev, newBooking]);
  };

  const handleUpdateBooking = (id: string, updates: Partial<Booking>) => {
    setBookings(prev => prev.map(booking => 
      booking.id === id ? { ...booking, ...updates } : booking
    ));
  };

  const handleDeleteBooking = (id: string) => {
    setBookings(prev => prev.filter(booking => booking.id !== id));
  };

  // AI Chat lead qualification handler
  const handleLeadQualified = (data: any) => {
    console.log('Lead qualified with data:', data);
    // In a real app, this would create a new lead from the AI chat data
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard leads={leads} properties={properties} bookings={bookings} />;
      case 'leads':
        return (
          <LeadManagement
            leads={leads}
            onAddLead={handleAddLead}
            onUpdateLead={handleUpdateLead}
            onDeleteLead={handleDeleteLead}
          />
        );
      case 'properties':
        return (
          <PropertyManagement
            properties={properties}
            onAddProperty={handleAddProperty}
            onUpdateProperty={handleUpdateProperty}
            onDeleteProperty={handleDeleteProperty}
          />
        );
      case 'chat':
        return <AIChat onLeadQualified={handleLeadQualified} />;
      case 'bookings':
        return (
          <BookingManagement
            bookings={bookings}
            leads={leads}
            properties={properties}
            onAddBooking={handleAddBooking}
            onUpdateBooking={handleUpdateBooking}
            onDeleteBooking={handleDeleteBooking}
          />
        );
      default:
        return <Dashboard leads={leads} properties={properties} bookings={bookings} />;
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab} onQuickAdd={() => setShowQuickAdd(true)}>
      {renderContent()}
      <QuickAddModal
        isOpen={showQuickAdd}
        onClose={() => setShowQuickAdd(false)}
        onAddLead={handleAddLead}
        onAddProperty={handleAddProperty}
        onAddBooking={handleAddBooking}
        leads={leads}
        properties={properties}
      />
    </Layout>
  );
}

export default App;