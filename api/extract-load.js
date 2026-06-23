const MAX_BODY_BYTES = 11 * 1024 * 1024;

function send(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

function extractOutputText(response) {
  if (typeof response.output_text === "string") return response.output_text;
  for (const item of response.output || []) {
    for (const content of item.content || []) {
      if (content.type === "output_text" && typeof content.text === "string") return content.text;
    }
  }
  return "";
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed." });
  if (!process.env.OPENAI_API_KEY) return send(res, 500, { error: "OPENAI_API_KEY is not configured in Vercel." });

  const contentLength = Number(req.headers["content-length"] || 0);
  if (contentLength > MAX_BODY_BYTES) return send(res, 413, { error: "Image payload is too large." });

  try {
    const { imageDataUrl } = req.body || {};
    if (typeof imageDataUrl !== "string" || !imageDataUrl.startsWith("data:image/")) {
      return send(res, 400, { error: "A valid image is required." });
    }

    const schema = {
      type: "object",
      properties: {
        source: { type: ["string", "null"] },
        broker: { type: ["string", "null"] },
        origin: { type: ["string", "null"] },
        destination: { type: ["string", "null"] },
        loadedMiles: { type: ["number", "null"] },
        deadheadMiles: { type: ["number", "null"] },
        grossPay: { type: ["number", "null"] },
        fsc: { type: ["number", "null"] },
        stops: { type: ["number", "null"] },
        weight: { type: ["number", "null"] },
        equipment: { type: ["string", "null"] },
        commodity: { type: ["string", "null"] },
        pickup: { type: ["string", "null"] },
        delivery: { type: ["string", "null"] },
        warnings: { type: "array", items: { type: "string" } }
      },
      required: ["source","broker","origin","destination","loadedMiles","deadheadMiles","grossPay","fsc","stops","weight","equipment","commodity","pickup","delivery","warnings"],
      additionalProperties: false
    };

    const apiResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        input: [{
          role: "user",
          content: [
            {
              type: "input_text",
              text: "Extract trucking load details from this screenshot. Return null when a value is absent or uncertain. Never infer miles, rate, locations, dates, weight, stops, FSC, equipment, commodity, broker, or source from general knowledge. Gross pay means the offered total shown. Keep city/state text as displayed. Put uncertainty notes in warnings."
            },
            { type: "input_image", image_url: imageDataUrl, detail: "high" }
          ]
        }],
        text: {
          format: {
            type: "json_schema",
            name: "load_extraction",
            strict: true,
            schema
          }
        }
      })
    });

    const responseJson = await apiResponse.json();
    if (!apiResponse.ok) {
      console.error("OpenAI API error", responseJson);
      return send(res, 502, { error: responseJson?.error?.message || "OpenAI extraction request failed." });
    }

    const outputText = extractOutputText(responseJson);
    if (!outputText) return send(res, 502, { error: "The AI returned no extraction data." });

    let data;
    try { data = JSON.parse(outputText); }
    catch { return send(res, 502, { error: "The AI returned invalid structured data." }); }

    return send(res, 200, { data });
  } catch (error) {
    console.error(error);
    return send(res, 500, { error: "Server error while extracting the load." });
  }
};
