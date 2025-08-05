// OpenRouter API integration for AI-powered invoice enhancement

import type { OpenRouterResponse, AIEnhancementRequest } from '@/types/invoice';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Available models for different use cases
export const OPENROUTER_MODELS = {
  // Best for content enhancement and professional writing
  enhancement: 'anthropic/claude-3.5-sonnet',
  // Good for quick categorization and basic tasks
  categorization: 'openai/gpt-4o-mini',
  // Best for translation tasks
  translation: 'anthropic/claude-3.5-sonnet',
  // For generating complete invoices from descriptions
  generation: 'anthropic/claude-3.5-sonnet'
} as const;

interface OpenRouterConfig {
  apiKey: string;
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

export class OpenRouterService {
  private apiKey: string;
  private defaultModel: string;
  private maxTokens: number;
  private temperature: number;

  constructor(config: OpenRouterConfig) {
    this.apiKey = config.apiKey;
    this.defaultModel = config.model || OPENROUTER_MODELS.enhancement;
    this.maxTokens = config.maxTokens || 1000;
    this.temperature = config.temperature || 0.3;
  }

  private async makeRequest(
    messages: Array<{ role: string; content: string }>,
    model?: string
  ): Promise<OpenRouterResponse> {
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': window.location.origin,
        'X-Title': 'Invoice Generator Pro'
      },
      body: JSON.stringify({
        model: model || this.defaultModel,
        messages,
        max_tokens: this.maxTokens,
        temperature: this.temperature,
        stream: false
      })
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`OpenRouter API error: ${response.status} - ${error}`);
    }

    return response.json();
  }

  async enhanceDescription(description: string, context?: { industry?: string; tone?: string }): Promise<string> {
    const contextInfo = context ? 
      `Industry: ${context.industry || 'General'}, Tone: ${context.tone || 'Professional'}` : 
      'Professional tone';

    const messages = [
      {
        role: 'system',
        content: `You are a professional invoice writing assistant. Your task is to enhance invoice line item descriptions to be more professional, clear, and detailed while maintaining accuracy. ${contextInfo}. Keep the core meaning but make it more professional and comprehensive.`
      },
      {
        role: 'user',
        content: `Please enhance this invoice line item description: "${description}"`
      }
    ];

    const response = await this.makeRequest(messages, OPENROUTER_MODELS.enhancement);
    return response.choices[0]?.message?.content?.trim() || description;
  }

  async generateInvoiceFromDescription(description: string, context?: { 
    customerName?: string; 
    industry?: string;
    currency?: string;
  }): Promise<{
    lineItems: Array<{ description: string; quantity: number; unitPrice: number }>;
    notes?: string;
    paymentTerms?: string;
  }> {
    const contextInfo = [
      context?.customerName && `Customer: ${context.customerName}`,
      context?.industry && `Industry: ${context.industry}`,
      context?.currency && `Currency: ${context.currency}`
    ].filter(Boolean).join(', ');

    const messages = [
      {
        role: 'system',
        content: `You are an expert invoice generator. Based on a description of work or services, generate a professional invoice with appropriate line items, quantities, and estimated prices. ${contextInfo ? `Context: ${contextInfo}` : ''}
        
        Respond with a JSON object containing:
        - lineItems: Array of {description, quantity, unitPrice}
        - notes: Optional professional notes
        - paymentTerms: Suggested payment terms
        
        Make prices reasonable and market-appropriate. Be specific and professional in descriptions.`
      },
      {
        role: 'user',
        content: `Generate invoice line items for: ${description}`
      }
    ];

    const response = await this.makeRequest(messages, OPENROUTER_MODELS.generation);
    const content = response.choices[0]?.message?.content?.trim();
    
    try {
      // Extract JSON from the response
      const jsonMatch = content?.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (error) {
      console.error('Failed to parse AI response:', error);
    }

    // Fallback to basic parsing
    return {
      lineItems: [
        {
          description: description,
          quantity: 1,
          unitPrice: 100
        }
      ]
    };
  }

  async categorizeLineItem(description: string): Promise<string> {
    const messages = [
      {
        role: 'system',
        content: 'You are an invoice categorization assistant. Categorize the line item into one of these categories: Consulting, Development, Design, Marketing, Support, Products, Travel, Other. Respond with only the category name.'
      },
      {
        role: 'user',
        content: `Categorize this line item: "${description}"`
      }
    ];

    const response = await this.makeRequest(messages, OPENROUTER_MODELS.categorization);
    return response.choices[0]?.message?.content?.trim() || 'Other';
  }

  async translateInvoice(content: string, targetLanguage: string): Promise<string> {
    const messages = [
      {
        role: 'system',
        content: `You are a professional translation assistant specialized in business and legal documents. Translate the following invoice content to ${targetLanguage} while maintaining professional terminology and legal accuracy.`
      },
      {
        role: 'user',
        content: content
      }
    ];

    const response = await this.makeRequest(messages, OPENROUTER_MODELS.translation);
    return response.choices[0]?.message?.content?.trim() || content;
  }

  async improveInvoiceContent(content: string, type: 'terms' | 'notes' | 'description'): Promise<string> {
    const systemPrompts = {
      terms: 'You are a legal writing assistant. Improve these invoice terms and conditions to be more professional, clear, and legally sound while remaining fair and reasonable.',
      notes: 'You are a professional business writer. Improve these invoice notes to be more professional, clear, and helpful for the client.',
      description: 'You are a professional service description writer. Improve this service description to be more detailed, professional, and valuable-sounding while maintaining accuracy.'
    };

    const messages = [
      {
        role: 'system',
        content: systemPrompts[type]
      },
      {
        role: 'user',
        content: content
      }
    ];

    const response = await this.makeRequest(messages, OPENROUTER_MODELS.enhancement);
    return response.choices[0]?.message?.content?.trim() || content;
  }

  async detectLanguage(text: string): Promise<string> {
    const messages = [
      {
        role: 'system',
        content: 'Detect the language of the following text and respond with just the language name in English (e.g., "English", "Spanish", "French").'
      },
      {
        role: 'user',
        content: text
      }
    ];

    const response = await this.makeRequest(messages, OPENROUTER_MODELS.categorization);
    return response.choices[0]?.message?.content?.trim() || 'English';
  }
}

// Utility function to create OpenRouter service instance
export function createOpenRouterService(apiKey: string): OpenRouterService {
  return new OpenRouterService({ apiKey });
}

// Error handling utilities
export class OpenRouterError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public details?: any
  ) {
    super(message);
    this.name = 'OpenRouterError';
  }
}

export function handleOpenRouterError(error: any): string {
  if (error instanceof OpenRouterError) {
    return error.message;
  }
  
  if (error.message?.includes('API key')) {
    return 'Invalid API key. Please check your OpenRouter API key.';
  }
  
  if (error.message?.includes('rate limit')) {
    return 'Rate limit exceeded. Please try again in a moment.';
  }
  
  if (error.message?.includes('network')) {
    return 'Network error. Please check your internet connection.';
  }
  
  return 'An unexpected error occurred. Please try again.';
}