// Enhanced AI service for EstateLinker real estate qualification
// Integrates with OpenAI API concepts for intelligent responses

export interface ChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: string;
  isVoice?: boolean;
}

export interface AIResponse {
  message: string;
  confidence: number;
  intent?: string;
  extractedData?: {
    budget?: string;
    propertyType?: string;
    location?: string;
    timeline?: string;
    name?: string;
    email?: string;
    phone?: string;
  };
}

// Real estate knowledge base
const PROPERTY_TYPES = ['house', 'apartment', 'condo', 'townhouse', 'villa', 'duplex', 'studio'];
const LOCATIONS = ['downtown', 'midtown', 'uptown', 'suburbs', 'waterfront', 'city center', 'residential area'];
const BUDGET_RANGES = ['under $200k', '$200k-$400k', '$400k-$600k', '$600k-$800k', '$800k-$1M', 'over $1M'];

// Enhanced real estate relevance checker
export function isRealEstateRelevant(message: string): boolean {
  const lowerMessage = message.toLowerCase().trim();
  
  // Real estate keywords (expanded)
  const realEstateKeywords = [
    // Property types
    'house', 'home', 'property', 'apartment', 'condo', 'townhouse', 'villa', 'duplex', 'studio',
    // Actions
    'buy', 'sell', 'rent', 'lease', 'purchase', 'sale', 'listing', 'invest', 'mortgage',
    // Features
    'bedroom', 'bathroom', 'kitchen', 'garage', 'yard', 'garden', 'pool', 'balcony',
    // Financial
    'budget', 'price', 'cost', 'financing', 'loan', 'down payment', 'monthly payment',
    // Location
    'location', 'neighborhood', 'area', 'district', 'downtown', 'suburb', 'near', 'close to',
    // Services
    'agent', 'realtor', 'broker', 'viewing', 'tour', 'inspection', 'appraisal',
    // Measurements
    'square feet', 'sqft', 'lot size', 'acreage', 'floor plan',
    // Types
    'investment', 'commercial', 'residential', 'new construction', 'foreclosure',
    // Common phrases
    'looking for', 'interested in', 'want to', 'need', 'searching', 'find',
    // Greetings (allowed)
    'hello', 'hi', 'hey', 'help', 'assistance', 'information'
  ];
  
  // Check for real estate keywords
  const hasRealEstateKeywords = realEstateKeywords.some(keyword => 
    lowerMessage.includes(keyword)
  );
  
  // Allow short messages (likely greetings or simple responses)
  const isShortMessage = message.trim().length < 15;
  
  // Allow questions starting with common question words
  const isQuestion = /^(what|how|when|where|why|can|do|does|is|are|will|would|could)/i.test(lowerMessage);
  
  return hasRealEstateKeywords || isShortMessage || isQuestion;
}

// Conversation state management
interface ConversationState {
  stage: 'greeting' | 'budget' | 'property_type' | 'location' | 'features' | 'contact' | 'qualified';
  extractedData: {
    name?: string;
    email?: string;
    phone?: string;
    budget?: string;
    propertyType?: string;
    location?: string;
    bedrooms?: number;
    timeline?: string;
    features?: string[];
  };
  askedQuestions: string[];
  lastResponse?: string;
}

let conversationState: ConversationState = {
  stage: 'greeting',
  extractedData: {},
  askedQuestions: [],
  lastResponse: undefined
};

// Reset conversation state
export function resetConversationState() {
  conversationState = {
    stage: 'greeting',
    extractedData: {},
    askedQuestions: [],
    lastResponse: undefined
  };
}

// Extract information from user message
function extractInformation(message: string): Partial<ConversationState['extractedData']> {
  const lowerMessage = message.toLowerCase();
  const extracted: Partial<ConversationState['extractedData']> = {};
  
  // Extract budget
  const budgetPatterns = [
    /\$(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)\s*(?:k|thousand)?/gi,
    /(\d{1,3}(?:,\d{3})*)\s*(?:k|thousand|dollars?)/gi,
    /budget.*?(\d{1,3}(?:,\d{3})*)/gi,
    /around\s*\$?(\d{1,3}(?:,\d{3})*)/gi,
    /up\s*to\s*\$?(\d{1,3}(?:,\d{3})*)/gi
  ];
  
  for (const pattern of budgetPatterns) {
    const match = message.match(pattern);
    if (match) {
      extracted.budget = match[0];
      break;
    }
  }
  
  // Extract property type
  for (const type of PROPERTY_TYPES) {
    if (lowerMessage.includes(type)) {
      extracted.propertyType = type;
      break;
    }
  }
  
  // Extract location
  const locationPatterns = [
    /(?:in|near|around|at)\s+([a-zA-Z\s]{2,20})/gi,
    /location.*?([a-zA-Z\s]{2,15})/gi,
    /area.*?([a-zA-Z\s]{2,15})/gi
  ];
  
  for (const pattern of locationPatterns) {
    const match = message.match(pattern);
    if (match && match[1]) {
      const location = match[1].trim();
      if (location.length > 2 && location.length < 20) {
        extracted.location = location;
        break;
      }
    }
  }
  
  // Extract contact info
  const emailMatch = message.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  if (emailMatch) {
    extracted.email = emailMatch[0];
  }
  
  const phoneMatch = message.match(/(\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/);
  if (phoneMatch) {
    extracted.phone = phoneMatch[0];
  }
  
  const namePatterns = [
    /(?:my name is|i'm|i am|call me)\s+([a-zA-Z\s]{2,30})/gi,
    /(?:name.*?)([A-Z][a-zA-Z\s]{1,25})/g
  ];
  
  for (const pattern of namePatterns) {
    const match = message.match(pattern);
    if (match && match[1]) {
      const name = match[1].trim();
      if (name.length > 1 && name.length < 30) {
        extracted.name = name;
        break;
      }
    }
  }
  
  // Extract bedrooms
  const bedroomMatch = message.match(/(\d+)\s*(?:bed|bedroom)/gi);
  if (bedroomMatch) {
    extracted.bedrooms = parseInt(bedroomMatch[0]);
  }
  
  return extracted;
}

// Generate contextual AI response
export async function getAIResponse(message: string, context: ChatMessage[] = []): Promise<AIResponse> {
  // Simulate realistic API delay
  await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 800));
  
  const lowerMessage = message.toLowerCase().trim();
  
  // Check relevance first
  if (!isRealEstateRelevant(message)) {
    const offTopicResponses = [
      "I'm EstateLinker's AI assistant, specialized in real estate. I can help you find properties, understand market prices, schedule viewings, and connect you with agents. What type of property are you looking for?",
      "I focus on real estate matters. I can assist with property searches, market analysis, scheduling viewings, and connecting you with our agents. Are you looking to buy, sell, or rent?",
      "As your real estate AI assistant, I'm here to help with property-related questions. I can help you find homes, condos, or commercial properties. What's your housing need today?"
    ];
    
    const response = offTopicResponses[Math.floor(Math.random() * offTopicResponses.length)];
    
    conversationState.lastResponse = response;
    return {
      message: response,
      confidence: 0.95,
      intent: 'off_topic'
    };
  }
  
  // Reset state for new conversations
  if (context.length <= 2) {
    resetConversationState();
  }
  
  // Extract information from current message
  const newInfo = extractInformation(message);
  
  // Update extracted data with new information
  conversationState.extractedData = { ...conversationState.extractedData, ...newInfo };
  
  let response = '';
  let intent = 'conversation';
  
  // Handle specific real estate questions first
  if (lowerMessage.includes('price') || lowerMessage.includes('cost') || lowerMessage.includes('expensive')) {
    const priceResponses = [
      "Property prices vary by location and features. In general, houses offer more space but higher maintenance, while condos have lower upkeep but HOA fees. What's your budget range?",
      "Pricing depends on the area, size, and amenities. I can help you find properties within your budget. What price range are you considering?",
      "Real estate prices fluctuate based on market conditions and location. What type of property and budget range interest you most?"
    ];
    response = priceResponses[Math.floor(Math.random() * priceResponses.length)];
    intent = 'pricing_info';
  }
  
  else if (lowerMessage.includes('mortgage') || lowerMessage.includes('financing') || lowerMessage.includes('loan')) {
    const mortgageResponses = [
      "For financing, I recommend getting pre-approved first. This strengthens your offers and shows sellers you're serious. What's your target price range?",
      "Mortgage options vary based on your credit score and down payment. Generally, you'll need 3-20% down. Are you a first-time buyer?",
      "I can connect you with our preferred lenders for financing options. What type of property are you looking to finance?"
    ];
    response = mortgageResponses[Math.floor(Math.random() * mortgageResponses.length)];
    intent = 'financing_info';
  }
  
  else if (lowerMessage.includes('location') || lowerMessage.includes('area') || lowerMessage.includes('neighborhood')) {
    const locationResponses = [
      "Location is crucial! Different areas offer different lifestyles and amenities. Are you looking for urban, suburban, or rural settings?",
      "Each neighborhood has its unique character. Do you prefer being close to downtown, schools, or specific amenities?",
      "I can help you explore different areas based on your lifestyle needs. What's most important to you - commute time, schools, or entertainment?"
    ];
    response = locationResponses[Math.floor(Math.random() * locationResponses.length)];
    intent = 'location_inquiry';
  }
  
  else if (lowerMessage.includes('bedroom') || lowerMessage.includes('bathroom') || lowerMessage.includes('room')) {
    const roomResponses = [
      "Room count is important for comfort and future needs. How many bedrooms and bathrooms do you need?",
      "Space requirements vary by family size and lifestyle. Are you looking for a specific number of bedrooms?",
      "I can help you find properties with the right room configuration. What's your ideal bedroom and bathroom count?"
    ];
    response = roomResponses[Math.floor(Math.random() * roomResponses.length)];
    intent = 'room_inquiry';
  }
  
  else if (lowerMessage.includes('viewing') || lowerMessage.includes('tour') || lowerMessage.includes('see') || lowerMessage.includes('visit')) {
    const viewingResponses = [
      "I'd be happy to schedule property viewings for you! We offer both in-person and virtual tours. What type of properties would you like to see?",
      "Property tours are essential for making the right choice. I can arrange viewings that fit your schedule. When would work best for you?",
      "Let's get you viewing some properties! I can schedule appointments with our agents. What areas interest you most?"
    ];
    response = viewingResponses[Math.floor(Math.random() * viewingResponses.length)];
    intent = 'scheduling';
  }
  
  // Handle greetings and initial contact
  else if (conversationState.stage === 'greeting' || lowerMessage.match(/^(hi|hello|hey|good morning|good afternoon|good evening|start|help)/)) {
    const greetingResponses = [
      "Hello! I'm your EstateLinker AI assistant. I help people find their perfect properties. Are you looking to buy, sell, or rent?",
      "Welcome to EstateLinker! I'm here to help with all your real estate needs. What type of property interests you?",
      "Hi there! I specialize in helping clients find great properties. What can I help you with today - buying, selling, or renting?"
    ];
    
    if (!conversationState.askedQuestions.includes('greeting')) {
      conversationState.stage = 'budget';
      conversationState.askedQuestions.push('greeting');
      response = greetingResponses[Math.floor(Math.random() * greetingResponses.length)];
      intent = 'greeting';
    } else {
      response = "How can I continue helping you with your property search today?";
      intent = 'greeting_repeat';
    }
  }
  
  // Budget collection
  else if (conversationState.stage === 'budget' && !conversationState.extractedData.budget) {
    if (newInfo.budget) {
      conversationState.stage = 'property_type';
      conversationState.askedQuestions.push('budget');
      response = `Great! With a budget of ${newInfo.budget}, you have excellent options. What type of property interests you - house, apartment, condo, or townhouse?`;
      intent = 'budget_collected';
    } else if (!conversationState.askedQuestions.includes('budget_prompt')) {
      conversationState.askedQuestions.push('budget_prompt');
      response = "To help you find the perfect property, what's your budget range? You can say something like '$300,000 to $500,000' or 'under $400k'.";
      intent = 'budget_inquiry';
    } else {
      response = "Your budget helps me find suitable properties. Could you share your price range?";
      intent = 'budget_repeat';
    }
  }
  
  // Property type collection
  else if (conversationState.stage === 'property_type' && !conversationState.extractedData.propertyType) {
    if (newInfo.propertyType) {
      conversationState.stage = 'location';
      conversationState.askedQuestions.push('property_type');
      response = `A ${newInfo.propertyType} is a great choice! What location or area would you prefer?`;
      intent = 'property_type_collected';
    } else if (!conversationState.askedQuestions.includes('property_type_prompt')) {
      conversationState.askedQuestions.push('property_type_prompt');
      response = "What type of property interests you? I can help with houses, apartments, condos, townhouses, or studios. Which appeals to you?";
      intent = 'property_type_inquiry';
    } else {
      response = "What property type would you prefer?";
      intent = 'property_type_repeat';
    }
  }
  
  // Location collection
  else if (conversationState.stage === 'location' && !conversationState.extractedData.location) {
    if (newInfo.location) {
      conversationState.stage = 'features';
      conversationState.askedQuestions.push('location');
      response = `${newInfo.location} is a wonderful area! Do you have specific requirements like number of bedrooms, bathrooms, or special features?`;
      intent = 'location_collected';
    } else if (!conversationState.askedQuestions.includes('location_prompt')) {
      conversationState.askedQuestions.push('location_prompt');
      response = "What area or location would you prefer? You can mention specific neighborhoods, general areas, or proximity to important places.";
      intent = 'location_inquiry';
    } else {
      response = "Which area or neighborhood interests you most?";
      intent = 'location_repeat';
    }
  }
  
  // Features and requirements
  else if (conversationState.stage === 'features') {
    conversationState.stage = 'contact';
    conversationState.askedQuestions.push('features');
    const summary = `Perfect! I have your preferences: ${conversationState.extractedData.budget || 'flexible budget'}, ${conversationState.extractedData.propertyType || 'property type'} in ${conversationState.extractedData.location || 'your preferred area'}. To schedule viewings and send you listings, I'll need your contact information. What's your name and email or phone?`;
    response = summary;
    intent = 'contact_request';
  }
  
  // Contact information collection
  else if (conversationState.stage === 'contact' && (!conversationState.extractedData.name || (!conversationState.extractedData.email && !conversationState.extractedData.phone))) {
    if (newInfo.name || newInfo.email || newInfo.phone) {
      conversationState.stage = 'qualified';
      conversationState.askedQuestions.push('contact');
      response = `Thank you${conversationState.extractedData.name ? `, ${conversationState.extractedData.name}` : ''}! I can now help you with property searches, schedule viewings, or connect you with our agents. What would you like to do first?`;
      intent = 'qualified';
    } else if (!conversationState.askedQuestions.includes('contact_prompt')) {
      conversationState.askedQuestions.push('contact_prompt');
      response = "To help you further, I'll need your contact information. Could you share your name and either your email or phone number?";
      intent = 'contact_inquiry';
    } else {
      response = "I still need your contact details to proceed. Your name and email or phone number would be great.";
      intent = 'contact_repeat';
    }
  }
  
  // Qualified lead - offer services
  else if (conversationState.stage === 'qualified') {
    if (lowerMessage.includes('viewing') || lowerMessage.includes('schedule') || lowerMessage.includes('appointment')) {
      response = "I'll schedule property viewings that match your criteria. Our agents are available weekdays 9 AM - 6 PM and weekends 10 AM - 4 PM. What days work best for you?";
      intent = 'scheduling';
    } else if (lowerMessage.includes('listing') || lowerMessage.includes('properties') || lowerMessage.includes('show')) {
      response = "I can show you properties that match your criteria. Would you like me to email you listings, schedule viewings, or connect you with an agent?";
      intent = 'listings';
    } else if (lowerMessage.includes('agent') || lowerMessage.includes('call') || lowerMessage.includes('contact')) {
      response = "I'll connect you with an experienced agent who specializes in your area and price range. When would be the best time for them to contact you?";
      intent = 'agent_contact';
    } else {
      response = "Perfect! How would you like to proceed? I can show you property listings, schedule viewings, connect you with an agent, or provide market analysis. What interests you most?";
      intent = 'next_steps';
    }
  }
  
  // Default response for ongoing conversation
  else {
    const generalResponses = [
      "I understand. What specific property features are most important to you?",
      "That's helpful. What other details about your ideal property can you share?",
      "I see. What else would you like to know about our properties or services?",
      "Great! What other questions do you have about real estate or our services?",
      "Thanks for that information. How else can I help with your property search?"
    ];
    
    // Avoid repeating the same response
    let selectedResponse;
    do {
      selectedResponse = generalResponses[Math.floor(Math.random() * generalResponses.length)];
    } while (selectedResponse === conversationState.lastResponse && generalResponses.length > 1);
    
    response = selectedResponse;
    intent = 'general';
  }
  
  // Store the response to avoid repetition
  conversationState.lastResponse = response;
  
  return {
    message: response,
    confidence: 0.90 + Math.random() * 0.10,
    intent,
    extractedData: conversationState.extractedData
  };
}