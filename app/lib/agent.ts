import { GardenProfile, QuestionContext } from '../types';

export class GardenAgentEngine {
  private profile: GardenProfile;
  private context: QuestionContext;
  private conversationHistory: { role: string; content: string }[];

  constructor() {
    this.profile = {
      gardenStyle: [],
      plantPreferences: [],
      usagePatterns: [],
      desiredFeels: [],
      specialFeatures: [],
    };
    this.context = {
      topic: 'style',
      askedQuestions: [],
      needsMoreInfo: ['style', 'plants', 'usage', 'feelings'],
    };
    this.conversationHistory = [];
  }

  private analyzeResponse(userResponse: string): {
    styles: string[];
    plants: string[];
    usage: string[];
    feelings: string[];
    details: { [key: string]: string };
  } {
    const response = userResponse.toLowerCase();
    const extracted = {
      styles: [] as string[],
      plants: [] as string[],
      usage: [] as string[],
      feelings: [] as string[],
      details: {} as { [key: string]: string },
    };

    // Style keywords
    const styleMap: { [key: string]: string[] } = {
      'Modern/Contemporary': ['modern', 'contemporary', 'minimalist', 'clean lines', 'geometric'],
      'Japanese/Zen': ['japanese', 'zen', 'peaceful', 'bamboo', 'meditation', 'rocks', 'gravel'],
      'English Cottage': ['cottage', 'english', 'romantic', 'charming', 'traditional', 'roses'],
      'Mediterranean': ['mediterranean', 'tuscan', 'italian', 'terracotta', 'lavender', 'olive'],
      'Tropical': ['tropical', 'exotic', 'lush', 'palms', 'humid', 'vibrant'],
      'Desert/Xeriscaping': ['desert', 'xeriscape', 'drought', 'succulents', 'cactus', 'low water'],
      'Formal': ['formal', 'symmetrical', 'structured', 'hedges', 'topiary'],
      'Naturalistic/Wild': ['natural', 'wild', 'meadow', 'native', 'wildlife', 'informal'],
    };

    // Plant keywords
    const plantMap: { [key: string]: string[] } = {
      'Flowers': ['flowers', 'blooms', 'colorful', 'petals', 'perennials', 'annuals'],
      'Shrubs': ['shrubs', 'bushes', 'hedges', 'evergreen'],
      'Trees': ['trees', 'shade', 'canopy', 'oak', 'maple'],
      'Vegetables': ['vegetables', 'veggies', 'tomatoes', 'herbs', 'edible', 'food'],
      'Herbs': ['herbs', 'basil', 'rosemary', 'thyme', 'culinary'],
      'Succulents': ['succulents', 'cactus', 'agave', 'aloe'],
      'Ornamental Grasses': ['grasses', 'ornamental grass', 'texture', 'movement'],
      'Vines': ['vines', 'climbing', 'vertical', 'trellis'],
      'Ground Cover': ['ground cover', 'carpet', 'low growing'],
    };

    // Usage keywords
    const usageMap: { [key: string]: string[] } = {
      'Entertainment/Hosting': ['entertain', 'hosting', 'parties', 'guests', 'gatherings', 'dining'],
      'Relaxation': ['relax', 'unwind', 'peaceful', 'quiet', 'escape', 'retreat'],
      'Play Area': ['play', 'children', 'kids', 'family', 'active'],
      'Gardening/Growing': ['gardening', 'growing', 'tending', 'cultivating', 'harvest'],
      'Meditation': ['meditation', 'mindfulness', 'contemplation', 'spiritual'],
      'Exercise': ['exercise', 'yoga', 'fitness', 'workout'],
      'Wildlife Watching': ['wildlife', 'birds', 'butterflies', 'nature watching'],
      'Outdoor Work': ['work', 'office', 'workspace', 'desk'],
    };

    // Feeling keywords
    const feelingMap: { [key: string]: string[] } = {
      'Peaceful/Serene': ['peaceful', 'serene', 'calm', 'tranquil', 'quiet'],
      'Vibrant/Energetic': ['vibrant', 'energetic', 'lively', 'colorful', 'exciting'],
      'Romantic': ['romantic', 'intimate', 'cozy', 'charming'],
      'Luxurious': ['luxurious', 'elegant', 'sophisticated', 'upscale'],
      'Natural/Wild': ['natural', 'wild', 'organic', 'untamed'],
      'Minimalist': ['minimalist', 'simple', 'clean', 'uncluttered'],
      'Cozy/Intimate': ['cozy', 'intimate', 'warm', 'inviting'],
      'Majestic': ['majestic', 'grand', 'impressive', 'stunning'],
    };

    // Extract styles
    for (const [style, keywords] of Object.entries(styleMap)) {
      if (keywords.some(keyword => response.includes(keyword))) {
        extracted.styles.push(style);
      }
    }

    // Extract plants
    for (const [plant, keywords] of Object.entries(plantMap)) {
      if (keywords.some(keyword => response.includes(keyword))) {
        extracted.plants.push(plant);
      }
    }

    // Extract usage
    for (const [usage, keywords] of Object.entries(usageMap)) {
      if (keywords.some(keyword => response.includes(keyword))) {
        extracted.usage.push(usage);
      }
    }

    // Extract feelings
    for (const [feeling, keywords] of Object.entries(feelingMap)) {
      if (keywords.some(keyword => response.includes(keyword))) {
        extracted.feelings.push(feeling);
      }
    }

    // Extract details
    if (response.match(/\d+\s*(sq|square|feet|ft|meters|m)/i)) {
      const match = response.match(/(\d+)\s*(sq|square|feet|ft|meters|m)/i);
      if (match) extracted.details.spaceSize = match[0];
    }

    if (response.includes('sun') || response.includes('shade') || response.includes('partial')) {
      if (response.includes('full sun')) extracted.details.sunExposure = 'Full Sun';
      else if (response.includes('full shade')) extracted.details.sunExposure = 'Full Shade';
      else if (response.includes('partial')) extracted.details.sunExposure = 'Partial Sun';
    }

    const maintenanceLevels = ['low maintenance', 'high maintenance', 'medium maintenance'];
    for (const level of maintenanceLevels) {
      if (response.includes(level)) {
        extracted.details.maintenance = level.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      }
    }

    return extracted;
  }

  private updateProfile(extracted: ReturnType<typeof this.analyzeResponse>): void {
    if (extracted.styles.length > 0) {
      this.profile.gardenStyle = [...new Set([...this.profile.gardenStyle, ...extracted.styles])];
      this.context.needsMoreInfo = this.context.needsMoreInfo.filter(t => t !== 'style');
    }
    if (extracted.plants.length > 0) {
      this.profile.plantPreferences = [...new Set([...this.profile.plantPreferences, ...extracted.plants])];
      this.context.needsMoreInfo = this.context.needsMoreInfo.filter(t => t !== 'plants');
    }
    if (extracted.usage.length > 0) {
      this.profile.usagePatterns = [...new Set([...this.profile.usagePatterns, ...extracted.usage])];
      this.context.needsMoreInfo = this.context.needsMoreInfo.filter(t => t !== 'usage');
    }
    if (extracted.feelings.length > 0) {
      this.profile.desiredFeels = [...new Set([...this.profile.desiredFeels, ...extracted.feelings])];
      this.context.needsMoreInfo = this.context.needsMoreInfo.filter(t => t !== 'feelings');
    }

    Object.assign(this.profile, extracted.details);
  }

  private determineNextTopic(): 'style' | 'plants' | 'usage' | 'feelings' | 'details' | 'summary' {
    if (this.context.needsMoreInfo.includes('style')) return 'style';
    if (this.context.needsMoreInfo.includes('plants')) return 'plants';
    if (this.context.needsMoreInfo.includes('usage')) return 'usage';
    if (this.context.needsMoreInfo.includes('feelings')) return 'feelings';

    // Check if we need more details
    if (!this.profile.spaceSize || !this.profile.sunExposure || !this.profile.maintenance) {
      return 'details';
    }

    return 'summary';
  }

  private generateQuestion(): string {
    const topic = this.determineNextTopic();
    this.context.topic = topic;

    const questions: { [key: string]: string[] } = {
      style: [
        "Let's start by exploring your garden style preferences! What kind of aesthetic speaks to you? For example, do you prefer modern and minimalist, a cozy English cottage feel, a serene Japanese zen garden, or perhaps something wild and naturalistic?",
        "I'd love to know more about the visual style you're drawn to. Are you attracted to formal symmetrical designs, relaxed informal layouts, or maybe a specific cultural style like Mediterranean or tropical?",
      ],
      plants: [
        "Now let's talk about plants! What types catch your eye? Are you drawn to colorful flowers, structured shrubs, productive vegetables and herbs, or perhaps striking architectural plants like grasses or succulents?",
        "What kinds of plants make your heart sing? Do you love the abundance of a flower garden, the practicality of edibles, the drama of large trees, or maybe the low-maintenance appeal of succulents?",
      ],
      usage: [
        "How do you imagine using your garden space? Is it mainly for entertaining guests, a peaceful retreat for relaxation, an active play area, a space for growing food, or perhaps multiple purposes?",
        "Tell me about your ideal day in the garden. Are you hosting dinner parties, meditating in solitude, playing with children, tending to plants, or simply enjoying morning coffee?",
      ],
      feelings: [
        "What emotions or atmosphere do you want your garden to evoke? Should it feel peaceful and serene, vibrant and energetic, romantic and intimate, wild and natural, or something else entirely?",
        "Close your eyes and imagine stepping into your dream garden. What's the feeling you get? Is it tranquil and calming, exciting and colorful, cozy and intimate, or majestic and awe-inspiring?",
      ],
      details: [
        "Let's gather some practical details. Can you tell me about the size of your space, how much sun it gets (full sun, partial, or shade), and your preferred maintenance level (low, medium, or high)?",
        "A few practical questions: How large is your garden area? What's the sun exposure like throughout the day? And how much time do you want to spend on maintenance?",
      ],
      summary: [
        "Wonderful! I've gathered so much insight about your preferences. Let me summarize what I've learned and create your personalized garden profile.",
      ],
    };

    const topicQuestions = questions[topic] || questions.style;
    const questionIndex = Math.floor(Math.random() * topicQuestions.length);
    const question = topicQuestions[questionIndex];

    this.context.askedQuestions.push(question);
    return question;
  }

  private generateSummary(): string {
    let summary = "🌿 **Your Personalized Garden Profile** 🌿\n\n";

    if (this.profile.gardenStyle.length > 0) {
      summary += `**Garden Style:** ${this.profile.gardenStyle.join(', ')}\n\n`;
    }

    if (this.profile.plantPreferences.length > 0) {
      summary += `**Plant Preferences:** ${this.profile.plantPreferences.join(', ')}\n\n`;
    }

    if (this.profile.usagePatterns.length > 0) {
      summary += `**How You'll Use Your Garden:** ${this.profile.usagePatterns.join(', ')}\n\n`;
    }

    if (this.profile.desiredFeels.length > 0) {
      summary += `**Desired Atmosphere:** ${this.profile.desiredFeels.join(', ')}\n\n`;
    }

    if (this.profile.spaceSize || this.profile.sunExposure || this.profile.maintenance) {
      summary += "**Practical Details:**\n";
      if (this.profile.spaceSize) summary += `- Space Size: ${this.profile.spaceSize}\n`;
      if (this.profile.sunExposure) summary += `- Sun Exposure: ${this.profile.sunExposure}\n`;
      if (this.profile.maintenance) summary += `- Maintenance Level: ${this.profile.maintenance}\n`;
      summary += "\n";
    }

    summary += "---\n\n";
    summary += "**Design Recommendations:**\n\n";

    // Generate smart recommendations based on profile
    const recommendations = this.generateRecommendations();
    summary += recommendations;

    summary += "\n\n---\n\n";
    summary += "Would you like me to explore any aspect in more detail, or shall we refine any of these preferences?";

    return summary;
  }

  private generateRecommendations(): string {
    let recs = "";

    // Style-based recommendations
    if (this.profile.gardenStyle.includes('Modern/Contemporary')) {
      recs += "• Consider clean lines with geometric planters, ornamental grasses, and a limited color palette\n";
    }
    if (this.profile.gardenStyle.includes('Japanese/Zen')) {
      recs += "• Incorporate elements like bamboo, Japanese maples, stone lanterns, and a water feature\n";
    }
    if (this.profile.gardenStyle.includes('English Cottage')) {
      recs += "• Plant abundant perennials, climbing roses, hollyhocks, and create winding pathways\n";
    }

    // Plant-based recommendations
    if (this.profile.plantPreferences.includes('Vegetables')) {
      recs += "• Dedicate a sunny area for raised beds with easy access to water\n";
    }
    if (this.profile.plantPreferences.includes('Flowers')) {
      recs += "• Create layered borders with spring, summer, and fall bloomers for year-round color\n";
    }

    // Usage-based recommendations
    if (this.profile.usagePatterns.includes('Entertainment/Hosting')) {
      recs += "• Include a patio area with outdoor seating and ambient lighting\n";
    }
    if (this.profile.usagePatterns.includes('Relaxation')) {
      recs += "• Create a secluded corner with a bench or hammock surrounded by fragrant plants\n";
    }
    if (this.profile.usagePatterns.includes('Play Area')) {
      recs += "• Designate an open lawn area and consider durable, non-toxic plants around the perimeter\n";
    }

    // Feeling-based recommendations
    if (this.profile.desiredFeels.includes('Peaceful/Serene')) {
      recs += "• Use soft colors (whites, pastels, silvers), add gentle water sounds, and create privacy screening\n";
    }
    if (this.profile.desiredFeels.includes('Vibrant/Energetic')) {
      recs += "• Choose bold colors (reds, oranges, purples) and mix different textures and heights\n";
    }

    // Practical recommendations
    if (this.profile.maintenance === 'Low Maintenance') {
      recs += "• Focus on native plants, perennials, and ground covers that require minimal care\n";
    }
    if (this.profile.sunExposure === 'Full Shade') {
      recs += "• Emphasize foliage plants like hostas, ferns, and shade-loving perennials\n";
    }

    if (recs === "") {
      recs = "• Based on your preferences, I recommend starting with a few key focal points and building from there\n";
    }

    return recs;
  }

  public processUserMessage(userMessage: string): string {
    this.conversationHistory.push({ role: 'user', content: userMessage });

    // Analyze the user's response
    const extracted = this.analyzeResponse(userMessage);
    this.updateProfile(extracted);

    // Determine next step
    const nextTopic = this.determineNextTopic();

    let response: string;
    if (nextTopic === 'summary') {
      response = this.generateSummary();
    } else {
      // Acknowledge what we learned
      let acknowledgment = "";
      if (extracted.styles.length > 0 || extracted.plants.length > 0 ||
          extracted.usage.length > 0 || extracted.feelings.length > 0) {
        acknowledgment = "Great! ";
      }

      // Generate next question
      response = acknowledgment + this.generateQuestion();
    }

    this.conversationHistory.push({ role: 'assistant', content: response });
    return response;
  }

  public getInitialMessage(): string {
    return this.generateQuestion();
  }

  public getProfile(): GardenProfile {
    return this.profile;
  }
}
