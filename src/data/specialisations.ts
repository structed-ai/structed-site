/**
 * The specialisations a client interview can run on, as the provider sees
 * them on the app's provider screen (STRUCTED_Marketing_provider_screen_2026-11-11).
 * Grouped by service. Agreed with Marina 2026-12-10: the site says "70
 * specialisations" everywhere, and the figure is counted from this list.
 */
export interface Specialisation { key: string; name: string; when: string; kind: string }
export interface SpecGroup { service: string; items: Specialisation[] }

export const specGroups: SpecGroup[] = [
  {
    service: "B2B content & LinkedIn",
    items: [
      { key: "b2b_content_visual_design", name: "B2B article & white paper graphics", kind: "Design", when: "When your client needs diagrams, quote graphics or other visuals for B2B articles, white papers or case studies, including full layout if they ask for it." },
      { key: "b2b_audience_and_category_research", name: "B2B audience & category research", kind: "Research", when: "When your client wants to start, grow, review or improve B2B content and needs to understand buyers, what matters to them, where they get information or what competitors publish." },
      { key: "b2b_content_analytics_and_optimisation", name: "B2B content analytics", kind: "Analytics & optimization", when: "When your client wants to measure how their B2B content performs across channels, from launch onward, and decide what to improve next." },
      { key: "b2b_content_production_and_editing", name: "B2B content editing & formatting", kind: "Production & editing", when: "When your client has approved B2B articles or case studies that need editing, proofreading and formatting for each channel before they go out." },
      { key: "linkedin_audience_and_topic_research", name: "LinkedIn audience & topic research", kind: "Research", when: "When your client wants to start, grow, review or improve LinkedIn content and needs to learn who to reach, which topics and formats interest them, or what similar accounts post." },
      { key: "linkedin_visual_content_design", name: "LinkedIn carousel & post design", kind: "Design", when: "When your client needs carousels, quote cards or images for their LinkedIn posts." },
      { key: "linkedin_content_analytics_and_optimisation", name: "LinkedIn content analytics", kind: "Analytics & optimization", when: "When your client wants to track how their LinkedIn posts perform, from the very first posts, and see what to improve next." },
      { key: "linkedin_ghostwriting", name: "LinkedIn ghostwriting", kind: "Writing & copy", when: "When your client wants LinkedIn posts or articles written in a founder's or executive's own voice." },
      { key: "linkedin_content_production_and_publishing", name: "LinkedIn post scheduling & publishing", kind: "Production & editing", when: "When your client has approved LinkedIn posts and needs them formatted, scheduled and published on the right profile or page." },
      { key: "b2b_content_writing", name: "Long-form B2B content", kind: "Writing & copy", when: "When your client needs long-form content for business buyers: articles, white papers or case studies." },
    ],
  },
  {
    service: "Email & newsletters",
    items: [
      { key: "email_and_newsletter_analytics_and_optimisation", name: "Email & newsletter analytics", kind: "Analytics & optimization", when: "When your client wants to measure how emails or newsletters perform, from the first campaign onward, and find what to improve." },
      { key: "email_automation", name: "Email automation & platform setup", kind: "Setup & implementation", when: "When your client needs their email platform set up: automated sequences, triggers, segments and integrations." },
      { key: "email_copywriting", name: "Email copywriting", kind: "Writing & copy", when: "When your client needs marketing emails written or rewritten, from one-off campaigns to automated sequences like welcome or win-back emails." },
      { key: "email_deliverability_and_domain_setup", name: "Email deliverability & domain setup", kind: "Setup & implementation", when: "When your client's emails land in spam, or they're setting up a new sending domain and need authentication (SPF, DKIM, DMARC) and warm-up." },
      { key: "email_design", name: "Email design", kind: "Design", when: "When your client needs the look of their marketing emails designed, from one-off campaigns to automated sequences and reusable templates." },
      { key: "email_html_markup", name: "HTML email coding", kind: "Setup & implementation", when: "When your client has approved email designs that need coding into responsive HTML and testing in major email clients." },
      { key: "newsletter_editorial_production", name: "Newsletter issue production", kind: "Production & editing", when: "When your client has approved material for a newsletter and needs each issue assembled, proofread and ready to send." },
      { key: "newsletter_layout_design", name: "Newsletter layout design", kind: "Design", when: "When your client needs a newsletter layout and template that's easy to read in an inbox, including on mobile." },
      { key: "newsletter_publishing_setup", name: "Newsletter platform setup", kind: "Setup & implementation", when: "When your client is starting a regular newsletter and needs the platform set up: subscriber lists, issue templates and sending settings." },
      { key: "newsletter_writing", name: "Newsletter writing", kind: "Writing & copy", when: "When your client publishes a regular newsletter and needs the issues written." },
    ],
  },
  {
    service: "Paid ads & funnels",
    items: [
      { key: "paid_audience_and_competitor_research", name: "Ad audience & competitor research", kind: "Research", when: "When your client is about to launch paid ads or retargeting and needs to know which audience to focus on, what matters to them in an ad, and what competitors offer." },
      { key: "ad_copywriting", name: "Ad copywriting", kind: "Writing & copy", when: "When your client needs text for paid ads, new or refreshed, for one or more ad platforms." },
      { key: "ad_creative_design", name: "Ad creative design", kind: "Design", when: "When your client needs visuals for paid ads, new or refreshed, in the sizes each ad platform requires." },
      { key: "ad_creative_production_adaptation", name: "Ad creative resizing & variants", kind: "Production & editing", when: "When your client has approved ad designs and needs them resized or turned into variants for different placements." },
      { key: "funnel_analytics_and_optimisation", name: "Funnel analytics", kind: "Analytics & optimization", when: "When your client has a sales funnel running and wants to find where people drop off and what to test to fix it." },
      { key: "funnel_journey_setup", name: "Funnel build & tracking", kind: "Setup & implementation", when: "When your client needs a sales funnel built or fixed: the order of steps, which offer appears when, and tracking between them." },
      { key: "funnel_copywriting", name: "Funnel copywriting", kind: "Writing & copy", when: "When your client needs copy across several connected steps of a sales funnel, not just for one ad or landing page." },
      { key: "paid_campaign_setup", name: "Paid campaign setup", kind: "Setup & implementation", when: "When your client is launching or scaling paid ads and needs campaigns, audiences and conversion tracking set up correctly." },
      { key: "paid_media_optimisation", name: "Paid media optimization", kind: "Analytics & optimization", when: "When your client has paid campaigns running and needs budgets and bids managed to keep the cost per lead or sale in check." },
    ],
  },
  {
    service: "SEO & AI search",
    items: [
      { key: "ai_answer_optimisation_copywriting", name: "AI answer copywriting", kind: "Writing & copy", when: "When your client wants content written specifically to be quoted in answers from AI assistants like ChatGPT." },
      { key: "ai_visibility_monitoring_and_optimisation", name: "AI visibility monitoring", kind: "Analytics & optimization", when: "When your client needs to track how AI assistants like ChatGPT mention their brand over time and see where its visibility could improve." },
      { key: "ai_visibility_research", name: "AI visibility research", kind: "Research", when: "When your client wants to know whether AI assistants like ChatGPT mention their brand, what they say, and where competitors show up instead." },
      { key: "keyword_and_serp_research", name: "Keyword & SERP research", kind: "Research", when: "When your client wants more search traffic, has lost rankings or sees search visitors stop converting, and needs to know which queries to target and how competitive they are." },
      { key: "seo_performance_and_optimisation", name: "Ongoing SEO optimization", kind: "Analytics & optimization", when: "When your client has a live website and wants to grow search traffic, recover lost rankings, or improve pages based on results." },
      { key: "seo_content_production_and_updating", name: "SEO content publishing & updates", kind: "Production & editing", when: "When your client has an approved SEO content plan and needs pages published, refreshed and kept up to date." },
      { key: "seo_copywriting", name: "SEO copywriting", kind: "Writing & copy", when: "When your client needs articles or page copy written to be found for specific searches." },
      { key: "entity_and_schema_optimisation", name: "Structured data & entity setup", kind: "Setup & implementation", when: "When your client wants search engines and AI assistants to understand who the company is and what it does, through structured data on their site." },
      { key: "technical_seo", name: "Technical SEO", kind: "Setup & implementation", when: "When your client's site has technical problems that stop search engines from finding, crawling or indexing its pages, or it's too slow." },
    ],
  },
  {
    service: "Websites & landing pages",
    items: [
      { key: "landing_page_build_setup", name: "Landing page build & setup", kind: "Setup & implementation", when: "When your client has a designed landing page that needs building in a page builder, with forms, tracking and integrations." },
      { key: "landing_page_copywriting", name: "Landing page copywriting", kind: "Writing & copy", when: "When your client needs copy for one landing page with a single goal, whether it's new or not converting." },
      { key: "landing_page_design", name: "Landing page design", kind: "Design", when: "When your client needs a landing page designed or redesigned so visitors understand the offer and take the next step." },
      { key: "website_content_editing_and_publishing", name: "Ongoing website content updates", kind: "Production & editing", when: "When your client needs their existing website kept up to date: regular text and image changes and routine publishing." },
      { key: "website_and_landing_page_analytics_and_cro", name: "Website & landing page CRO", kind: "Analytics & optimization", when: "When your client's website or landing page gets visitors but not enough conversions, and they want to test what will improve it." },
      { key: "website_ux_ui_design", name: "Website UX/UI design", kind: "Design", when: "When your client needs a whole website designed or redesigned: screens, navigation and how people move through it." },
      { key: "website_build_and_cms_setup", name: "Website build & CMS setup", kind: "Setup & implementation", when: "When your client needs a new or redesigned website built, with a CMS their team can update without a developer." },
      { key: "web_content_production_and_publishing", name: "Website content publishing", kind: "Production & editing", when: "When your client has a batch of finished content, such as new pages or a landing page, to be put on their existing website." },
      { key: "website_copywriting", name: "Website copywriting", kind: "Writing & copy", when: "When your client needs copy for a full website or several connected pages, with a consistent voice and message throughout." },
    ],
  },
  {
    service: "Design & visual content",
    items: [
      { key: "campaign_visual_asset_design", name: "Campaign asset design", kind: "Design", when: "When your client is planning or running a campaign and needs a matching set of graphics for every place it will appear." },
      { key: "infographic_design", name: "Infographic design", kind: "Design", when: "When your client wants figures, comparisons or a process shown as one clear visual." },
      { key: "marketing_collateral_design", name: "Marketing collateral design", kind: "Design", when: "When your client needs brochures, one-pagers or sales sheets to send to customers or use in meetings." },
      { key: "marketing_visual_asset_design", name: "Mixed-format marketing graphics", kind: "Design", when: "When your client needs a mixed set of marketing graphics for different uses, rather than one campaign or a single format." },
      { key: "presentation_design", name: "Presentation design", kind: "Design", when: "When your client needs slides or a presentation template for sales pitches, meetings or internal use." },
      { key: "social_media_graphic_design", name: "Social media graphic design", kind: "Design", when: "When your client needs images or templates for social media posts, sized for each platform." },
      { key: "visual_reference_and_competitor_research", name: "Visual reference & competitor research", kind: "Research", when: "When your client is creating or refreshing visuals or planning a campaign and wants references that suit their buyers and market, plus competitor examples, before design starts." },
      { key: "visual_asset_adaptation_export", name: "Visual resizing & export", kind: "Production & editing", when: "When your client has approved designs and needs them resized and exported for different sizes, platforms or placements." },
      { key: "visual_template_setup", name: "Visual template setup", kind: "Setup & implementation", when: "When your client wants reusable design templates so their team can make new materials without designing each one from scratch." },
    ],
  },
  {
    service: "Brand & messaging",
    items: [
      { key: "brand_audience_and_competitor_research", name: "Brand & competitor research", kind: "Research", when: "When your client is creating or repositioning a brand and needs to know what customers value it for, what they notice in brands like it, and how competing brands are seen." },
      { key: "brand_measurement_and_tracking", name: "Brand health tracking", kind: "Analytics & optimization", when: "When your client wants to track how well their brand is known and how people see it over time." },
      { key: "brand_identity_design", name: "Brand identity design", kind: "Design", when: "When your client needs a new or refreshed visual identity: logo, colors, fonts and the rules for using them." },
      { key: "messaging_framework_development", name: "Messaging framework", kind: "Writing & copy", when: "When your client needs a shared set of core messages, supporting proof and audience versions so their team describes the offer consistently." },
      { key: "naming_and_tagline_development", name: "Naming & taglines", kind: "Writing & copy", when: "When your client needs a name or tagline for a company, product or feature." },
      { key: "tone_of_voice_development", name: "Tone of voice guide", kind: "Writing & copy", when: "When your client needs rules and examples for how their brand should sound in writing." },
    ],
  },
  {
    service: "Short-form video (Reels, TikTok)",
    items: [
      { key: "short_form_trend_and_audience_research", name: "Short-form trend & audience research", kind: "Research", when: "When your client is starting short videos or wants more reach and needs to know which formats and messages their buyers respond to, and what similar accounts post." },
      { key: "short_form_video_analytics_and_optimisation", name: "Short-form video analytics", kind: "Analytics & optimization", when: "When your client already posts short videos and wants to know where viewers stop watching and what to change next." },
      { key: "short_form_thumbnail_and_video_visual_design", name: "Short-form video covers & graphics", kind: "Design", when: "When your client needs covers, text overlays or a consistent on-screen look for their short videos." },
      { key: "short_form_video_production_editing", name: "Short-form video filming & editing", kind: "Production & editing", when: "When your client needs short videos filmed or edited and ready to post: cuts, pacing, captions and export." },
      { key: "short_form_video_scripting", name: "Short-form video scripting", kind: "Writing & copy", when: "When your client needs scripts for Reels, TikTok or Shorts, with strong openings and storylines designed to keep viewers watching." },
    ],
  },
  {
    service: "AI tools & workflows",
    items: [
      { key: "ai_tool_setup_and_automation", name: "AI tool setup & automation", kind: "Setup & implementation", when: "When your client needs AI tools connected to the systems they use, with shared prompts, access and automations set up or fixed." },
      { key: "ai_workflow_performance_and_optimisation", name: "AI workflow performance", kind: "Analytics & optimization", when: "When your client already uses AI in their marketing work and wants to know whether it's paying off and what to improve." },
    ],
  },
  {
    service: "Market research",
    items: [
      { key: "market_and_customer_research", name: "Market & customer research", kind: "Research", when: "When your client needs facts before a launch or other market decision: who else is selling, which niches exist, who might buy, where to sell, or what to charge." },
    ],
  },
];

/** The figure the whole site quotes. Counted, so it cannot drift from the list. */
export const SPECIALISATIONS_TOTAL = specGroups.reduce((n, g) => n + g.items.length, 0);
