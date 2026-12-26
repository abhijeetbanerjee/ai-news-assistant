import Parser from 'rss-parser';

const parser = new Parser();

// Curated list of high-authority AI sources
const FEEDS = [
  'https://openai.com/news/rss.xml',                    // OpenAI Official News
  'https://deepmind.google/blog/rss.xml',              // Google DeepMind Blog
  'https://huggingface.co/blog/feed.xml',              // Hugging Face Technical Blog
  'https://techcrunch.com/category/artificial-intelligence/feed/', // General Tech AI
  'https://www.theverge.com/ai-artificial-intelligence/rss/index.xml' // Consumer AI News
];

export async function GET() {
  try {
    const allItems = await Promise.all(
      FEEDS.map(async (url) => {
        try {
          const feed = await parser.parseURL(url);
          // Standardize source name for the UI
          const sourceName = feed.title.includes('DeepMind') ? 'Google DeepMind' : 
                             feed.title.includes('OpenAI') ? 'OpenAI' : 
                             feed.title.includes('Hugging') ? 'Hugging Face' : feed.title;
          
          return feed.items.map(item => ({
            title: item.title,
            summary: item.contentSnippet || item.content || "",
            link: item.link,
            date: item.pubDate,
            source: sourceName
          }));
        } catch (feedError) {
          console.error(`Failed to fetch ${url}:`, feedError);
          return []; // Skip broken feeds silently
        }
      })
    );

    // Flatten, filter out items without summaries, and sort by newest first
    const news = allItems
      .flat()
      .filter(item => item.title && item.summary)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    
    return new Response(JSON.stringify(news.slice(0, 15)), {
      headers: { 
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store' // Ensure we get fresh news
      }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: "Failed to fetch technical feeds" }), { status: 500 });
  }
}
