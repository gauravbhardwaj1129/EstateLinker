export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  budget: string;
  propertyType: string;
  location: string;
  status: 'new' | 'qualified' | 'contacted' | 'converted';
  createdAt: string;
  lastContact?: string;
  notes?: string;
}

export interface Property {
  id: string;
  title: string;
  type: string;
  price: number;
  location: string;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  status: 'available' | 'sold' | 'pending';
  images: string[];
  description: string;
  createdAt: string;
}

export interface Booking {
  id: string;
  leadId: string;
  propertyId: string;
  leadName: string;
  propertyTitle: string;
  date: string;
  time: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'booked';
  notes?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: string;
  isVoice?: boolean;
}