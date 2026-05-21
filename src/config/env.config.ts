// src/config/env.config.ts

import dotenv from 'dotenv';

dotenv.config();

export const config = {
  group1: {
    client_id: (process.env.GROUP1_GROUP_ID || '0'),
    instanceUrl: process.env.GROUP1_INSTANCE_URL || '',
    instanceToken: process.env.GROUP1_INSTANCE_TOKEN || ''
  },
  group2: {
    client_id: (process.env.GROUP2_GROUP_ID || '0'),
    instanceUrl: process.env.GROUP2_INSTANCE_URL || '',
    instanceToken: process.env.GROUP2_INSTANCE_TOKEN || ''
  },
  group3: {
    client_id: (process.env.GROUP3_GROUP_ID || '0'),
    instanceUrl: process.env.GROUP3_INSTANCE_URL || '',
    instanceToken: process.env.GROUP3_INSTANCE_TOKEN || ''
  },
  apiUrl: process.env.API_URL || '',
  apiToken: process.env.API_TOKEN || '',
  apiSecret: process.env.API_SECRET || '',
  apiKey: process.env.API_KEY || ''
};