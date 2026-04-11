/**
 * VISUAL ANALYSIS PROMPT ENGINE
 * Modular, composable prompt generation system for visual content analysis.
 * Each module targets a specific analytical layer and can be used independently.
 */

const PromptEngine = (() => {

  // ─── MODULE DEFINITIONS ──────────────────────────────────────────────────────

  const modules = {

    metadata: {
      id: 'metadata',
      label: 'Metadata',
      icon: '📋',
      prompt: () => `## MODULE 1 — METADATA & CONTEXT
Identify and report:
- **Platform**: Where was this likely posted or sourced from? (Pinterest, Instagram, TikTok, editorial, ad, etc.)
- **Format**: Static image, carousel frame, screenshot, mockup, editorial, UGC, professional shoot?
- **Orientation**: Portrait / Landscape / Square — and the likely intended use context (feed post, story, banner, pin, etc.)
- **Capture context**: Is this a screenshot, a professional asset, an organic post, or a curated repinned image?
- **Original creator signals**: Any visible handle, watermark, brand mark, or creator attribution?`
    },

    subject: {
      id: 'subject',
      label: 'Subject & Styling',
      icon: '👤',
      prompt: () => `## MODULE 2 — SUBJECT & STYLING ANALYSIS
Describe in detail:
- **Primary subject**: Who or what is the focus? (person, product, space, abstract, flat lay, etc.)
- **Secondary subjects**: Supporting elements in the frame.
- **Wardrobe / product styling**: Colors, textures, materials, fit, era of clothing or product design.
- **Hair & makeup / product finish**: Style, tone, condition — does it feel polished, raw, editorial, commercial?
- **Posing / placement**: Natural, directed, symmetrical, candid, stylized?
- **Subject mood**: What emotional state does the subject project? (confident, dreamy, vulnerable, aspirational, neutral, etc.)`
    },

    environment: {
      id: 'environment',
      label: 'Environment & Lighting',
      icon: '🌿',
      prompt: () => `## MODULE 3 — ENVIRONMENT & LIGHTING
Analyze the setting and light quality:
- **Location type**: Indoor / outdoor / studio / ambiguous?
- **Specific setting**: Bedroom, café, street, forest, rooftop, white cyc, etc.
- **Set dressing / props**: Notable environmental elements that contribute to the story.
- **Lighting quality**: Hard / soft / diffused / natural / artificial?
- **Light source direction**: Front-lit, side-lit, backlit, overhead, practical lighting?
- **Time of day (if applicable)**: Golden hour, midday, blue hour, night, or undetectable?
- **Color temperature**: Warm (orange/yellow tones) / cool (blue/grey tones) / neutral?
- **Shadows**: Deep and dramatic, soft and subtle, absent?`
    },

    aesthetic: {
      id: 'aesthetic',
      label: 'Aesthetic Patterns',
      icon: '🎨',
      prompt: () => `## MODULE 4 — AESTHETIC PATTERNS & VISUAL IDENTITY
Extract the visual DNA:
- **Dominant color palette**: List 3–5 primary colors with approximate hex codes or descriptive names (e.g., dusty rose, slate grey, warm ivory).
- **Color harmony type**: Monochromatic, analogous, complementary, triadic, muted/desaturated, high-saturation?
- **Mood / emotional tone**: What feeling does this image evoke? (nostalgic, aspirational, intimate, powerful, serene, edgy, romantic, etc.)
- **Decade / era reference**: Does this feel contemporary, Y2K, 70s vintage, 90s, timeless, futuristic, etc.?
- **Aesthetic category / moodboard label**: E.g. "quiet luxury," "dark academia," "coastal grandmother," "clean girl," "editorial chaos," "maximalist glam," etc.
- **Texture and surface quality**: Grain, softness, sharpness, film-like, digital-clean, gritty?
- **Visual rhythm**: Is there repetition, pattern, contrast, or visual tension that creates energy?`
    },

    composition: {
      id: 'composition',
      label: 'Composition & Framing',
      icon: '📐',
      prompt: () => `## MODULE 5 — COMPOSITION & FRAMING
Analyze the structural and spatial decisions:
- **Framing style**: Close-up, medium shot, wide, overhead/flat lay, environmental portrait?
- **Rule of thirds**: Is the subject centered or offset? How does placement affect energy?
- **Negative space**: Is there intentional empty space, and what role does it play?
- **Depth of field**: Deep focus (everything sharp), shallow (bokeh background), or somewhere in between?
- **Leading lines / geometry**: Are there lines, shapes, or architectural elements guiding the viewer's eye?
- **Symmetry vs. asymmetry**: Is the composition balanced or intentionally off-kilter?
- **Cropping decisions**: What is cut off? What is emphasized by the crop?
- **Camera angle**: Eye-level, low-angle (empowering), high-angle (intimate/vulnerable), bird's eye?`
    },

    psychology: {
      id: 'psychology',
      label: 'Psychological Appeal',
      icon: '🧠',
      prompt: () => `## MODULE 6 — PSYCHOLOGICAL & ASPIRATIONAL APPEAL
Decode what makes this resonate:
- **Core desire triggered**: What aspiration, fantasy, or feeling does the viewer want to inhabit? (beauty, status, belonging, escape, identity, control, etc.)
- **Identity projection**: Who does the viewer imagine themselves to be when they engage with this?
- **Social proof signals**: Does this image communicate status, community, exclusivity, or popularity?
- **FOMO triggers**: Is there a sense of "I want to be there / have that / feel that"?
- **Emotional safety / comfort**: Does it feel warm, inviting, safe? Or thrilling and transgressive?
- **Scroll-stopping mechanism**: What element arrests the eye when scrolling? (contrast, face, unexpected element, color pop, text, movement suggestion?)
- **Who is this for**: Describe the psychological profile of the ideal viewer for this image.`
    },

    brand: {
      id: 'brand',
      label: 'Brand Signals',
      icon: '🏷️',
      prompt: () => `## MODULE 7 — BRAND SIGNALS & POSITIONING
Identify commercial and brand context:
- **Visible brand marks**: Any logos, labels, product names visible in the frame?
- **Brand tier / positioning**: Does this feel luxury, mass-market, indie/DTC, editorial, fast fashion, artisan?
- **Brand personality signals**: What adjectives describe the implied brand? (e.g., "minimal and serious," "playful and inclusive," "aspirational and elite," etc.)
- **Influencer vs. brand content**: Does this feel like organic creator content, sponsored, or brand-produced?
- **Product integration style**: Hard sell, lifestyle placement, aspirational context, or incidental prop?
- **Trust and authenticity signals**: Does it feel authentic/raw or polished/produced?`
    },

    replication: {
      id: 'replication',
      label: 'Replication Strategy',
      icon: '🔁',
      prompt: () => `## MODULE 8 — REPLICATION & CONTENT CREATION STRATEGY
Practical breakdown for recreating or adapting this:
- **Equipment implied**: What camera, lens, or device was likely used? (DSLR with 50mm, iPhone portrait mode, film camera, studio strobe, etc.)
- **Lighting setup to replicate**: How would you recreate this light with accessible tools (ring light, reflector, window, strobe, etc.)?
- **Location/set requirements**: What do you need to source to recreate the environment?
- **Styling checklist**: Key wardrobe, prop, or product items needed.
- **Editing style**: What post-processing was applied? (Lightroom preset family, color grade, skin retouching, compositing?)
- **Difficulty to recreate**: Easy / Medium / Advanced — and why.
- **Budget estimate**: Accessible (under $50), moderate ($50–$500), high-production ($500+)?`
    },

    strategy: {
      id: 'strategy',
      label: 'Content Strategy',
      icon: '📣',
      prompt: () => `## MODULE 9 — CONTENT & PLATFORM STRATEGY
Translate this image into a deployable content asset:
- **Best platform fit**: Which platforms does this image perform best on and why? (Instagram feed, Reels cover, Pinterest, TikTok thumbnail, LinkedIn, editorial, etc.)
- **Caption angle**: What kind of caption would pair with this? (storytelling, product CTA, introspective, inspirational, conversational, educational?)
- **Caption draft**: Write a sample caption in two lengths — short (under 150 chars) and long (full engagement caption with hook, body, CTA).
- **Hashtag strategy**: Provide 15 relevant hashtags organized into tiers: niche (low competition), mid-tier, and broad reach.
- **Posting time recommendation**: Based on platform and content type, when is optimal?
- **Content series potential**: Could this image anchor a recurring series? What would that series look like?
- **A/B test recommendation**: What single variable would you test if running this as an ad?`
    },

    patterns: {
      id: 'patterns',
      label: 'Pattern Recognition',
      icon: '🔍',
      prompt: (context = {}) => {
        const tags = context.existingTags?.length
          ? `\nKnown tags from my collection: ${context.existingTags.join(', ')}`
          : '';
        const aesthetics = context.dominantAesthetics?.length
          ? `\nAesthetics I've been tracking: ${context.dominantAesthetics.join(', ')}`
          : '';
        return `## MODULE 10 — PATTERN RECOGNITION & COLLECTION INTELLIGENCE
Compare this image to broader creative patterns:${tags}${aesthetics}
- **Trend alignment**: Does this reflect a current visual trend, a timeless archetype, or a contrarian move?
- **Saturation level**: Is this aesthetic oversaturated on platforms right now, or still differentiated?
- **Collection fit**: How does this fit with or contrast against the other images in my inspiration library?
- **Emerging signals**: Are there micro-aesthetic details here that feel "next" rather than current?
- **Archetype classification**: Assign this image one primary archetype (e.g., "The Aspirational Everyday," "The Power Portrait," "The Immersive World," "The Proof of Life," etc.)
- **Derivative potential**: What 3 related image concepts does this suggest or imply?`;
      }
    }
  };

  // ─── PROMPT ASSEMBLER ─────────────────────────────────────────────────────────

  function buildPrompt(selectedModules = Object.keys(modules), context = {}) {
    const header = `# VISUAL CONTENT ANALYSIS REQUEST
You are a creative director, brand strategist, and visual intelligence analyst.
Analyze the attached image with precision, depth, and commercial awareness.
Do not summarize superficially — each module should provide actionable, specific insight.
Format your response using the exact module headers provided.

---
`;

    const footer = `
---
## SYNTHESIS
After completing all modules above, provide:
1. **One-sentence visual identity summary**: Distill the entire image into a single precise statement.
2. **Replication priority score** (1–10): How valuable is it to recreate this exact aesthetic?
3. **Top 3 actionable takeaways**: What should I do with this insight immediately?
4. **Closest real-world reference**: Name a brand, photographer, campaign, or creator whose work this most closely resembles.`;

    const body = selectedModules
      .filter(id => modules[id])
      .map(id => modules[id].prompt(context))
      .join('\n\n');

    return header + body + footer;
  }

  function buildQuickPrompt() {
    return `# QUICK VISUAL SNAPSHOT
Analyze this image rapidly. Provide:
1. **Aesthetic label** (2–3 words max)
2. **Dominant colors** (3 hex-approximate values)
3. **Mood** (1 word)
4. **Platform fit** (best single platform)
5. **Scroll-stop factor** (what makes it compelling in one sentence)
6. **Replication difficulty** (Easy / Medium / Hard)
7. **One caption idea** (under 100 characters)`;
  }

  function buildDeepDivePrompt(focus, context = {}) {
    const focusModules = {
      brand: ['metadata', 'brand', 'psychology', 'strategy'],
      aesthetic: ['aesthetic', 'composition', 'environment', 'patterns'],
      production: ['environment', 'composition', 'replication'],
      strategy: ['strategy', 'psychology', 'patterns']
    };

    const selected = focusModules[focus] || Object.keys(modules);
    return buildPrompt(selected, context);
  }

  // ─── PUBLIC API ───────────────────────────────────────────────────────────────

  return {
    modules,
    buildPrompt,
    buildQuickPrompt,
    buildDeepDivePrompt,
    getModuleIds: () => Object.keys(modules),
    getModule: (id) => modules[id]
  };

})();

// Export for use in other contexts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = PromptEngine;
}
