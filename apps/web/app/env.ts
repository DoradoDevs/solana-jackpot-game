export const env = {
  API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  WS_URL: process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3002',
  TOKEN_CA: process.env.NEXT_PUBLIC_TOKEN_CA || '',
};
