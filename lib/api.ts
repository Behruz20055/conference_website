// API configuration and service functions for Django backend

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api'

// Generic API request function
async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const url = `${API_BASE_URL}${endpoint}`
  
  console.log('Making API request to:', url)
  
  const defaultOptions: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  }

  console.log('Request options:', defaultOptions)

  try {
    const response = await fetch(url, defaultOptions)
    
    console.log('Response status:', response.status)
    
    if (!response.ok) {
      const errorText = await response.text()
      console.error('API Error Response:', errorText)
      throw new Error(`API request failed: ${response.status} ${response.statusText} - ${errorText}`)
    }
    
    return await response.json()
  } catch (error) {
    console.error('API request error:', error)
    throw error
  }
}

// Conference API functions
export const conferenceApi = {
  // Get all conferences with optional filters
  getConferences: async (params?: {
    conference_type__name?: string
    category?: string
    status?: string
    is_featured?: boolean
    search?: string
    page?: number
  }) => {
    const searchParams = new URLSearchParams()
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, value.toString())
        }
      })
    }
    
    const endpoint = `/conferences/${searchParams.toString() ? `?${searchParams.toString()}` : ''}`
    return apiRequest(endpoint)
  },

  // Get conference by slug
  getConference: async (slug: string) => {
    return apiRequest(`/conferences/${slug}/`)
  },

  // Get featured conferences
  getFeaturedConferences: async () => {
    return apiRequest('/conferences/featured/')
  },

  // Get upcoming conferences
  getUpcomingConferences: async () => {
    return apiRequest('/conferences/upcoming/')
  },

  // Get conferences by type (international/republic)
  getConferencesByType: async (type: 'international' | 'republic', params?: {
    status?: string
    page?: number
  }) => {
    const searchParams = new URLSearchParams({ type })
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, value.toString())
        }
      })
    }
    
    return apiRequest(`/conferences/by_type/?${searchParams.toString()}`)
  },

  // Get conference statistics
  getStats: async () => {
    return apiRequest('/conferences/stats/')
  },

  // Get conference venues
  getConferenceVenues: async (conferenceSlug: string) => {
    const response = await apiRequest(`/conferences/${conferenceSlug}/venues/`)
    return response.results || response
  },

  // Get conference materials
  getConferenceMaterials: async (conferenceSlug: string) => {
    try {
      // First try the specific conference materials endpoint
      const response = await apiRequest(`/conferences/${conferenceSlug}/materials/`)
      return response.results || response
    } catch (error) {
      console.log('Specific materials endpoint failed, trying general endpoint')
      // Fallback to general materials endpoint with filter
      const response = await apiRequest(`/materials/?conference__slug=${conferenceSlug}`)
      return response.results || response
    }
  }
}

// Registration API functions
export const registrationApi = {
  // Submit conference registration
  submitRegistration: async (registrationData: {
    conference: string
    first_name: string
    last_name: string
    email: string
    phone: string
    organization: string
    position: string
    country: string
    city: string
    presentation_type: string
    research_area: string
    abstract_title?: string
    abstract_text?: string
    special_requirements?: string
    newsletter_subscription?: boolean
  }) => {
    return apiRequest('/registrations/', {
      method: 'POST',
      body: JSON.stringify(registrationData)
    })
  }
}

// Partner API functions
export const partnerApi = {
  // Get all active partners
  getPartners: async () => {
    return apiRequest('/partners/')
  }
}

// Certificate API functions
export const certificateApi = {
  // Get certificates by conference
  getCertificatesByConference: async (conferenceId: string) => {
    return apiRequest(`/certificates/by_conference/?conference_id=${conferenceId}`)
  },
  
  // Search participant certificates
  searchParticipant: async (name: string, conferenceId?: string) => {
    const params = new URLSearchParams({ name })
    if (conferenceId) {
      params.append('conference_id', conferenceId)
    }
    return apiRequest(`/certificates/search_participant/?${params.toString()}`)
  }
}

// Collection API functions
export const collectionApi = {
  // Get all collections
  getCollections: async (params?: {
    conference?: string
    search?: string
  }) => {
    const searchParams = new URLSearchParams()
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, value.toString())
        }
      })
    }
    const endpoint = `/collections/${searchParams.toString() ? `?${searchParams.toString()}` : ''}`
    return apiRequest(endpoint)
  },
  
  // Get collection by ID
  getCollection: async (id: string) => {
    return apiRequest(`/collections/${id}/`)
  },
  
  // Get articles for collection
  getCollectionArticles: async (id: string) => {
    return apiRequest(`/collections/${id}/articles/`)
  }
}

// Article API functions
export const articleApi = {
  // Get all articles
  getArticles: async (params?: {
    collection?: string
    conference?: string
    search?: string
  }) => {
    const searchParams = new URLSearchParams()
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, value.toString())
        }
      })
    }
    const endpoint = `/articles/${searchParams.toString() ? `?${searchParams.toString()}` : ''}`
    return apiRequest(endpoint)
  },
  
  // Get article by ID
  getArticle: async (id: string) => {
    return apiRequest(`/articles/${id}/`)
  },
  
  // Submit new article
  submitArticle: async (articleData: FormData) => {
    const endpoint = '/articles/'
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      body: articleData,
      headers: {
        // Note: Don't set Content-Type when sending FormData
      }
    })
    
    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`API request failed: ${response.status} ${response.statusText} - ${errorText}`)
    }
    
    return await response.json()
  }
}

// Type definitions for API responses
export interface Conference {
  id: string
  slug: string
  title: string
  title_uz: string
  short_description: string
  short_description_uz: string
  description?: string
  description_uz?: string
  conference_type: {
    name: string
    display_name: string
    display_name_uz: string
  }
  category: {
    id: number
    name: string
    name_uz: string
    color: string
  }
  status: string
  status_uz: string
  start_date: string
  end_date: string
  location: string
  location_uz: string
  venue: string
  venue_uz: string
  max_participants: number
  current_participants: number
  registration_deadline?: string
  registration_fee: string
  featured_image?: string
  banner_image?: string
  organizer: string
  organizer_uz: string
  contact_email: string
  contact_phone: string
  languages: string
  topics?: string
  topics_uz?: string
  topics_list?: string[]
  topics_list_uz?: string[]
  is_featured: boolean
  is_registration_open: boolean
  days_until_conference: number
  created_at: string
  updated_at: string
  images?: ConferenceImage[]
  speakers?: ConferenceSpeaker[]
  documents?: ConferenceDocument[]
  materials?: ConferenceMaterial[]
}

export interface ConferenceStats {
  total_conferences: number
  international_conferences: number
  republic_conferences: number
  total_participants: number
  upcoming_conferences: number
  featured_conferences: number
}

export interface ConferenceImage {
  id: number
  image: string
  title: string
  title_uz: string
  description: string
  description_uz: string
  image_type: string
  order: number
  uploaded_at: string
}

export interface ConferenceSpeaker {
  id: number
  name: string
  title: string
  title_uz: string
  organization: string
  organization_uz: string
  bio: string
  bio_uz: string
  photo?: string
  email: string
  linkedin: string
  is_keynote: boolean
  order: number
}

export interface ConferenceDocument {
  id: number
  title: string
  title_uz: string
  document_type: string
  file: string
  description: string
  description_uz: string
  uploaded_at: string
}

export interface ConferenceVenue {
  id: number
  conference: string
  name: string
  name_uz: string
  address: string
  address_uz: string
  latitude?: number
  longitude?: number
  contact_person: string
  contact_person_uz: string
  contact_phone: string
  contact_email: string
  description: string
  description_uz: string
  image?: string
  capacity?: number
  facilities: string
  facilities_uz: string
  is_main_venue: boolean
  order: number
  created_at: string
}

export interface ConferenceMaterial {
  id: number
  conference: string
  title: string
  title_uz: string
  material_type: string
  file: string
  description: string
  description_uz: string
  author: string
  author_uz: string
  file_size: number
  is_public: boolean
  order: number
  uploaded_at: string
  download_link?: string
  download_url?: string
}

export interface Partner {
  id: number
  name: string
  logo: string
  website: string
  description: string
  order: number
}

export interface Certificate {
  id: number
  conference: string
  participant_name: string
  certificate_file: string
  certificate_number: string
  issue_date: string
}

export interface Article {
  id: number
  title: string
  title_uz: string
  authors: string
  authors_uz: string
  abstract: string
  abstract_uz: string
  keywords: string
  keywords_uz: string
  doi_link: string
  pages: string
  file: string
  order: number
  created_at: string
}

export interface Collection {
  id: number
  conference: string
  name: string
  name_uz: string
  description: string
  description_uz: string
  volume_number: number
  isbn: string
  file: string
  content_file: string
  cover_image: string
  publication_date: string
  is_published: boolean
  created_at: string
  updated_at: string
  articles?: Article[]
  article_count?: number
}

// Standalone API functions for compatibility
export const getConferenceVenues = async (conferenceSlug: string) => {
  const response = await conferenceApi.getConferenceVenues(conferenceSlug)
  return response
}

export const getConferenceMaterials = async (conferenceSlug: string) => {
  const response = await conferenceApi.getConferenceMaterials(conferenceSlug)
  return response
}