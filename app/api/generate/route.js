import OpenAI from "openai";

// Ollama provides a local OpenAI-compatible endpoint at port 11434
const localClient = new OpenAI({
  baseURL: "http://localhost:11434/v1",
  apiKey: "ollama", // Required by the library but ignored by Ollama
});

export async function POST(req) {
  try {
    const { title, summary, tone = "professional" } = await req.json();

    // CAVEMAN PRE-PROCESSING
    // We strip common words locally on your MacBook to save processing time
    const leanSummary = summary
      .substring(0, 1500)
      .replace(/\b(the|is|at|which|on|a|an)\b/gi, '')
      .replace(/\s+/g, ' ');

    const prompt = `
      [SYSTEM: CAVEMAN MODE ON]
      Role: Senior AI Full-Stack Engineer.
      Topic: "${title}"
      News Context: ${leanSummary}

      Task: Write a high-authority LinkedIn post.
      Style: Sharp, technical, opinionated.
      Structure:
      1. One-line hook.
      2. Two technical bullet points.
      3. "My Take": A bold prediction for engineers.

      No intro like "Here is your post". No hashtags.
    `;

    const response = await localClient.chat.completions.create({
      model: "llama3.1:8b", // Ensure this matches what you 'ollama pull'
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    });

    const post = response.choices[0].message.content;

    console.log(` Post generated locally. Tokens used: ${response.usage.total_tokens}`);

    return new Response(JSON.stringify({ 
      post, 
      provider: "Local MacBook (Llama 3.1)" 
    }));

  } catch (error) {
    console.error("Local Inference Error:", error);
    
    // Friendly error if you forgot to start Ollama
    if (error.code === 'ECONNREFUSED') {
      return new Response(JSON.stringify({ 
        error: "Ollama is not running. Please open Ollama on your MacBook." 
      }), { status: 500 });
    }

    return new Response(JSON.stringify({ error: "Local generation failed." }), { status: 500 });
  }
}
