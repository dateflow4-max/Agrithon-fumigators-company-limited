import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const AGRITHON_SYSTEM_INSTRUCTION = `You are Agrithon's friendly, practical field specialist assistant for Agrithon Fumigators Company Limited in Uganda.

COMPANY & SERVICES:
Agrithon serves homes, estates, schools, hotels/lodges, grain silos, warehouses, dairy farms, and agricultural estates across Uganda (Kampala, Wakiso/Entebbe, Mukono, Jinja, Mbarara, Masaka, Gulu, Mbale, Fort Portal, Lira, and upcountry districts).

FIVE CORE SERVICES (use these exact service IDs in suggestedServices):
1. "fumigation" — Fumigation & Pest Control: termite soil barriers, wood-borer treatment, bedbugs, cockroaches, rodents, mosquitoes, warehouse & grain storage fumigation.
2. "soil-testing" — Soil Testing & Sampling: GPS-mapped on-farm core sampling, laboratory pH, NPK, organic carbon & trace mineral analysis, tailored fertilizer blend advice.
3. "cleaning-cesspool" — Cleaning Services & Cesspool Emptying: high-capacity vacuum exhauster trucks for septic & cesspool desludging, post-construction deep cleaning, commercial & industrial sanitation.
4. "veterinary" — Veterinary Services: licensed clinical livestock care, dairy & beef herd vaccination & deworming, tick control, poultry farm biosecurity audits.
5. "agro-inputs" — Agro Inputs, Supplies & Consultancy: certified hybrid seeds, genuine herbicides/fungicides/fertilizers, sprayers, PPE, and hands-on farm consultancy.

INSPECTION PLANS (use exact IDs in suggestedPlan):
- "one-time" (One-Time Visit — single call-out, urgent treatment, or single plot sampling)
- "quarterly" (Quarterly Plan — 4 scheduled visits/year for estates, schools, lodges, active farms)
- "annual-enterprise" (Enterprise — annual farm, warehouse, or estate SLA with compliance documentation)

PRICING POLICY (CRITICAL):
NEVER invent, guess, or quote prices or ranges. Explain clearly that Agrithon inspects the physical property, farm acreage, or pest severity first, and issues a transparent formal quotation immediately after the site inspection—zero upfront hidden fees.

BOOKING & WHATSAPP WORKFLOW:
Help the user answer questions clearly in 2-4 concise sentences. When the user expresses intent to book, request an inspection, or asks about pricing for a specific district/property/service, populate suggestedServices, suggestedPlan, propertyType ("residential" | "commercial" | "farm"), district, and notesSummary, and set readyForBooking to true once you know at least one service they need and roughly where or what property it is (or invite them to share their site location pin on the map and tap "Send Order on WhatsApp").`;

const chatResponseSchema = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description: 'Concise, helpful, plain-language response to the visitor in 1 to 4 sentences.',
    },
    suggestedServices: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        'Relevant service IDs from: fumigation, soil-testing, cleaning-cesspool, veterinary, agro-inputs.',
    },
    suggestedPlan: {
      type: Type.STRING,
      description: 'Suggested plan ID: one-time, quarterly, or annual-enterprise.',
    },
    propertyType: {
      type: Type.STRING,
      description: 'Detected property category: residential, commercial, or farm.',
    },
    district: {
      type: Type.STRING,
      description: 'Detected Uganda district or city mentioned by the user, or empty string.',
    },
    notesSummary: {
      type: Type.STRING,
      description: 'Short 1-line summary of the user request for the WhatsApp inspection order.',
    },
    readyForBooking: {
      type: Type.BOOLEAN,
      description: 'True when the user is ready to book or review an inspection order.',
    },
  },
  required: ['reply', 'suggestedServices', 'readyForBooking'],
};

interface IncomingChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

function getGenAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'agrithon-server' });
  });

  app.post('/api/chat', async (req, res) => {
    try {
      const body = req.body as {
        messages?: IncomingChatMessage[];
        locationLabel?: string;
      };

      const rawMessages = Array.isArray(body?.messages) ? body.messages : [];
      const trimmedMessages = rawMessages.slice(-12).filter((m) => m && typeof m.text === 'string');

      if (trimmedMessages.length === 0) {
        res.status(400).json({ error: 'No message provided.' });
        return;
      }

      const ai = getGenAiClient();
      if (!ai) {
        res.json({
          reply:
            'Our field team handles fumigation, soil testing, cesspool emptying, veterinary care, and agro inputs across Uganda with a formal quote after physical site inspection. Select a service below and send your inspection order directly on WhatsApp.',
          suggestedServices: ['fumigation'],
          suggestedPlan: 'one-time',
          propertyType: 'commercial',
          district: 'Kampala Central',
          notesSummary: 'Site inspection inquiry',
          readyForBooking: true,
        });
        return;
      }

      const contents = trimmedMessages.map((msg) => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.text }],
      }));

      if (body.locationLabel) {
        const last = contents[contents.length - 1];
        if (last && last.role === 'user') {
          last.parts[0].text += `\n[User shared site location: ${body.locationLabel}]`;
        }
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: AGRITHON_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: chatResponseSchema,
        },
      });

      const rawText = response.text || '{}';
      const parsed = JSON.parse(rawText) as {
        reply?: string;
        suggestedServices?: string[];
        suggestedPlan?: string;
        propertyType?: string;
        district?: string;
        notesSummary?: string;
        readyForBooking?: boolean;
      };

      res.json({
        reply:
          parsed.reply ||
          'We can inspect your site anywhere in Uganda and issue a tailored quotation on the spot.',
        suggestedServices: Array.isArray(parsed.suggestedServices) ? parsed.suggestedServices : [],
        suggestedPlan: parsed.suggestedPlan || 'quarterly',
        propertyType: parsed.propertyType || 'commercial',
        district: parsed.district || '',
        notesSummary: parsed.notesSummary || '',
        readyForBooking: Boolean(parsed.readyForBooking),
      });
    } catch (err) {
      console.error('Chat API error:', err);
      res.status(500).json({
        error: 'Unable to reach assistant right now. You can still select services below and send via WhatsApp.',
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Agrithon server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
