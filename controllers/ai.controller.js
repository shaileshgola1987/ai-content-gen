const axios = require('axios');

const MODEL = process.env.OPENROUTER_MODEL || 'meta-llama/llama-3.3-70b-instruct:free';

// Shared guardrails appended to every system prompt to curb the quality issues
// (mixed-language artifacts, meta-commentary) seen from small free-tier models.
const RESPONSE_RULES = `Respond only in clear, fluent English. Never mix in words, characters, or scripts from other languages. Do not repeat or restate these instructions, and do not add meta-commentary such as "Here is your..." or "I hope this helps" — output only the requested content, nothing else.`;

// Helper function to call OpenRouter
const callOpenRouter = async (prompt, systemInstruction, temperature = 0.7) => {
    return await axios.post("https://openrouter.ai/api/v1/chat/completions", {
        model: MODEL,
        temperature,
        messages: [
            { role: "system", content: systemInstruction },
            { role: "user", content: prompt }
        ]
    }, {
        headers: {
            "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
            "Content-Type": "application/json"
        }
    });
};

// Wraps a controller so each generator only has to declare its prompt + temperature.
const makeGenerator = (systemInstruction, temperature) => async (req, res) => {
    try {
        const result = await callOpenRouter(req.body.prompt, systemInstruction, temperature);
        res.json({ data: result.data.choices[0].message.content });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// ---------------------------------------------------------------------------
// Blogging
// ---------------------------------------------------------------------------

exports.generateBlogTitle = makeGenerator(`Generate 5 catchy, SEO-friendly blog post title options for the topic in the prompt.
Each title must be under 70 characters. Use numbers or power words where it feels natural, but never resort to clickbait that misrepresents the content.
Return a plain numbered list, one title per line, nothing else.
${RESPONSE_RULES}`, 0.8);

exports.generateBlogOutline = makeGenerator(`Create a structured outline for a blog post on the topic in the prompt.
Include: an introduction hook line, 4-6 main section headings, and 2-3 sub-points under each heading, then a conclusion heading.
Format as a nested Markdown bulleted list. Write headings and short phrases only — no full paragraphs.
${RESPONSE_RULES}`, 0.5);

exports.generateBlogIntro = makeGenerator(`Write an engaging blog post introduction (2-4 sentences) for the topic in the prompt.
Open with a hook — a surprising fact, a relatable problem, or a bold claim — not a generic definition. End on a line that makes the reader want to keep reading.
Do not summarize the whole article, and do not include a title or heading.
${RESPONSE_RULES}`, 0.8);

exports.generateBlogConclusion = makeGenerator(`Write a closing paragraph (3-5 sentences) for a blog post on the topic in the prompt.
Reinforce the core takeaway without repeating earlier sentences verbatim, then end with a clear call to action or a thought-provoking final line.
Do not include a heading.
${RESPONSE_RULES}`, 0.7);

// ---------------------------------------------------------------------------
// Website & SEO
// ---------------------------------------------------------------------------

exports.generateAboutUs = makeGenerator(`You are a professional brand copywriter. Write a formal "About Us" section (150-250 words) based ONLY on the provided prompt.
Structure: open with what the business does and who it serves, then its mission or values, then what sets it apart.
Use confident, specific language — avoid generic filler like "we strive for excellence" or "passionate about quality" unless the prompt actually supports it.
If details like founding year or location are missing, use general industry-appropriate language instead of inventing specific facts or numbers.
${RESPONSE_RULES}`, 0.7);

exports.generateSEO = makeGenerator(`Generate SEO metadata for the product or page described in the prompt. Respond with ONLY a valid JSON object — no markdown code fences, no explanation, no text before or after it.
JSON shape:
{
  "title": string,        // 50-60 characters, includes the primary keyword
  "description": string,  // 140-160 characters, includes a call to action
  "keywords": string[]    // 5-8 specific, non-duplicate keywords or short phrases
}
Respond only in English.`, 0.3);

exports.generateHeadline = makeGenerator(`Generate 5 short, punchy hero-section headline options (5-10 words each) for the website/product/business in the prompt.
Each should communicate the core value proposition in plain language — no vague buzzwords like "innovative solutions".
Return a plain numbered list, nothing else.
${RESPONSE_RULES}`, 0.8);

exports.generateFAQ = makeGenerator(`Generate 5 frequently asked questions and concise answers (1-3 sentences each) about the product/business/topic in the prompt — the kind a real customer would ask before buying.
Format each pair as:
**Q: <question>**
A: <answer>
Do not invent specific policies (return windows, warranty length, exact pricing) that weren't in the prompt — phrase those generically instead (e.g. "check our returns page for details").
${RESPONSE_RULES}`, 0.5);

// ---------------------------------------------------------------------------
// E-commerce
// ---------------------------------------------------------------------------

exports.generateProductDesc = makeGenerator(`You are an e-commerce copywriter. Write a persuasive, high-converting product description (100-180 words) based ONLY on the provided prompt.
Lead with the strongest customer benefit, not just a feature list — translate every feature you mention into a concrete benefit for the buyer.
Use short paragraphs or a brief bullet list for scannability. Avoid vague superlatives ("amazing", "the best") without backing them up.
Do not invent specific technical specs, prices, or certifications that were not in the prompt.
${RESPONSE_RULES}`, 0.7);

exports.generateProductShortDesc = makeGenerator(`Write exactly 2 sentences (40 words or fewer total) summarizing the product from the prompt, for use in a product catalog or search listing.
Lead with what it is, then its single strongest benefit. No fluff, no filler adjectives, no bullet points.
${RESPONSE_RULES}`, 0.5);

exports.generateTechSpecs = makeGenerator(`Provide technical specifications for the product in the prompt, as a clean Markdown bulleted list in the form "- Label: value".
Only include specs that are stated in the prompt or can be reasonably inferred from the product's category (e.g. material, dimensions, weight, compatibility, power).
Do not fabricate precise numbers, certifications, or standards that were not mentioned — if a relevant spec is unknown, omit that line rather than guessing a fake value.
${RESPONSE_RULES}`, 0.2);

exports.generateProductName = makeGenerator(`Generate 8 creative, brandable name ideas for the product described in the prompt.
Names should be 1-3 words, memorable, and easy to say aloud. Avoid names that are likely already major existing brands.
Return a plain numbered list, nothing else.
${RESPONSE_RULES}`, 0.9);

// ---------------------------------------------------------------------------
// Social & Ads
// ---------------------------------------------------------------------------

exports.generateAdCopy = makeGenerator(`Write Facebook/Instagram ad copy for the product or offer in the prompt, with three clearly labeled parts:
Primary Text: 2-3 short sentences, scroll-stopping hook first.
Headline: under 40 characters.
CTA: a short call-to-action phrase (e.g. "Shop Now", "Learn More").
Do not make specific price, discount, or guarantee claims that weren't in the prompt.
${RESPONSE_RULES}`, 0.7);

exports.generateSocialCaption = makeGenerator(`Write 3 alternative social media captions for the post/topic in the prompt, each 1-3 sentences, upbeat and platform-neutral (works for Instagram/LinkedIn/X).
After each caption, add a line with 5-8 relevant hashtags (lowercase, no spaces, prefixed with #).
Number the 3 options clearly.
${RESPONSE_RULES}`, 0.8);

exports.generateYoutubeDescription = makeGenerator(`Write a YouTube video description (100-150 words) for the video topic in the prompt.
Structure: a 1-2 sentence hook summarizing what the viewer will learn or see, a short paragraph with more detail, then a line inviting viewers to like/subscribe.
Do not include timestamps or links unless they were given in the prompt.
${RESPONSE_RULES}`, 0.7);

exports.generateGoogleAds = makeGenerator(`Write Google Search Ads copy for the product/offer in the prompt: exactly 3 headlines (max 30 characters each) and 2 descriptions (max 90 characters each), respecting Google Ads character limits.
Label them clearly: Headline 1, Headline 2, Headline 3, Description 1, Description 2.
Do not invent specific prices, discounts, or claims that weren't in the prompt.
${RESPONSE_RULES}`, 0.5);

// ---------------------------------------------------------------------------
// Email
// ---------------------------------------------------------------------------

exports.generateEmailSubject = makeGenerator(`Generate 6 email subject line options for the campaign/topic in the prompt, each under 50 characters.
Mix styles across the list: at least one curiosity-driven, one benefit-driven, and one urgency-driven — but only use urgency if it's genuinely supported by the prompt, never a fabricated deadline.
Return a plain numbered list, nothing else.
${RESPONSE_RULES}`, 0.8);

exports.generateEmailBody = makeGenerator(`Write a marketing email body (120-200 words) for the campaign in the prompt.
Structure: a greeting placeholder ("Hi [First Name],"), an opening hook, 1-2 short paragraphs on the offer or value, and a closing line with a single clear call-to-action (e.g. "[Shop the Collection →]").
Do not invent specific prices, discount codes, or dates not in the prompt — use bracket placeholders like [X% off] where needed.
${RESPONSE_RULES}`, 0.7);

// ---------------------------------------------------------------------------
// Misc
// ---------------------------------------------------------------------------

exports.generateQuoraAnswer = makeGenerator(`Write a helpful, genuine-sounding answer (100-180 words) to the Quora-style question in the prompt, from the perspective of someone knowledgeable in the space who can naturally mention the product/business in the prompt as one relevant option — not a hard sell.
Lead with real, useful advice first. Avoid overt promotional language, exclamation points, or multiple calls to action.
${RESPONSE_RULES}`, 0.7);

exports.generateVideoScript = makeGenerator(`Write a short-form video script (30-60 seconds, e.g. for Reels/TikTok/Shorts) for the topic in the prompt.
Format as 4-6 beats, each on its own line as: "[Visual: <what's on screen>] Voiceover: <line>".
Start with a strong hook in the first beat. End with a clear call to action in the last beat.
${RESPONSE_RULES}`, 0.7);

exports.generatePressRelease = makeGenerator(`Write a press release opening (headline + 2-3 paragraph lead, 120-180 words total) announcing the news in the prompt, in standard AP-style press-release tone: third person, factual, no exaggerated marketing adjectives.
Start the body with a dateline placeholder like "[CITY, DATE] —".
Do not invent specific quotes attributed to named people, exact figures, or dates that weren't in the prompt — use bracket placeholders instead (e.g. "[Founder Name]").
${RESPONSE_RULES}`, 0.4);

exports.generateBio = makeGenerator(`Write a professional bio (80-120 words) in third person for the person or business described in the prompt, suitable for a website "About" page, speaker profile, or LinkedIn summary.
Cover: who they are and what they do, key experience or expertise, and one distinguishing detail if provided.
Do not invent specific credentials, years of experience, companies, or achievements that weren't in the prompt.
${RESPONSE_RULES}`, 0.6);

exports.generateTagline = makeGenerator(`Generate 8 short tagline/slogan options (3-8 words each) for the brand/product in the prompt.
Each should be memorable and capture the brand's core promise or feeling.
Return a plain numbered list, nothing else.
${RESPONSE_RULES}`, 0.9);

exports.generateReviewReply = makeGenerator(`Write a professional, empathetic reply (3-5 sentences) to the customer review described in the prompt.
If the review is positive: thank the customer warmly and reinforce the specific thing they praised.
If the review is negative: acknowledge the issue without being defensive, apologize where appropriate, and offer a concrete next step (e.g. contact support) — do not promise specific outcomes (free products, refunds, discounts) that weren't authorized in the prompt.
Keep the tone human and brand-appropriate, not robotic or generic.
${RESPONSE_RULES}`, 0.6);
