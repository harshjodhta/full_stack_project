import GoogleProvider from './providers/GoogleProvider.js';
import OpenAIProvider from './providers/OpenAIProvider.js';
import DialogflowProvider from './providers/DialogflowProvider.js';
import MockProvider from './providers/MockProvider.js';

const instances = {
  google: new GoogleProvider(process.env.GOOGLE_API_KEY),
  openai: new OpenAIProvider(process.env.OPENAI_API_KEY),
  dialogflow: new DialogflowProvider(), // stub using env inside if needed
  mock: new MockProvider()
};

const AIProviderFactory = {
  getProvider(name = 'google'){
    return instances[name] || instances.google;
  }
};

export default AIProviderFactory;
