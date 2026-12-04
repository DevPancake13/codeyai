
const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
};

export default {
    async fetch(request, env, ctx) {

        if (request.method === "OPTIONS") {
            return new Response(null, {
                headers: corsHeaders
            });
        }

        if (request.method !== "POST") {
            return new Response("Codey.ai backend is running!", {
                headers: corsHeaders
            });
        }

        try {
            const data = await request.json();

            console.log("Incoming Gemini request:", JSON.stringify(data));

            const geminiResponse = await fetch(
                'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-goog-api-key': env.GEMINI_API_KEY
                    },
                    body: JSON.stringify(data)
                }
            );

            console.log("Gemini status:", geminiResponse.status);

            const geminiData = await geminiResponse.json();

            console.log("Full Gemini error:", JSON.stringify(geminiData));

            if (!geminiResponse.ok) {
                return new Response(JSON.stringify(geminiData), {
                    status: geminiResponse.status,
                    headers: {
                        ...corsHeaders,
                        "Content-Type": "application/json"
                    }
                });
            }

            const aiText = geminiData.candidates[0].content.parts[0].text;

            return new Response(JSON.stringify({ reply: aiText }), {
                headers: {
                    ...corsHeaders,
                    "Content-Type": "application/json"
                }
            });

        } catch (error) {
            console.error("Worker error:", error);

            return new Response(JSON.stringify({
                error: "Codey.ai encountered a backend error.",
                details: error.message
            }), {
                status: 500,
                headers: {
                    ...corsHeaders,
                    "Content-Type": "application/json"
                }
            });
        }
    }
};
