import { readFileSync, appendFileSync } from "node:fs";
const wav = readFileSync("public/demo/english.wav");
let model;
globalThis.fetch = async (input, init) => {
  const url = new URL(input);
  appendFileSync(process.env.QA_DIR + "/calls", url.pathname + "\n");
  const audio = process.env.QA_BAD_AUDIO ? "invalid" : wav;
  if (url.pathname.endsWith("/interactions")) {
    const request = JSON.parse(init.body);
    const part =
      request.response_format.type === "audio"
        ? {
            type: "audio",
            mime_type: "audio/wav",
            data: audio.toString("base64"),
          }
        : {
            type: "text",
            text: JSON.stringify({
              language: "en",
              segments: [
                {
                  start: 0,
                  end: request.input.some((p) => p.data?.length > 900000)
                    ? 15
                    : 8,
                  speaker: 0,
                  text: "Welcome to the voice library. This is a sample message to test speech generation.",
                  translatedText: "Hola, esta es una prueba.",
                  referenceQuality: {
                    cleanSpeech: true,
                    naturalDelivery: true,
                    overlappingSpeech: false,
                  },
                },
              ],
            }),
          };
    return Response.json({
      status: "completed",
      steps: [{ type: "model_output", content: [part] }],
    });
  }
  if (url.pathname === "/v1/tts" || url.pathname === "/track.wav")
    return new Response(audio);
  const ok = (data) => Response.json({ code: 200, data });
  if (url.pathname.endsWith("upload"))
    return ok({ downloadUrl: "https://tempfile.redpandaai.co/sample.wav" });
  if (url.pathname.endsWith("createTask")) {
    model = JSON.parse(init.body).model;
    return ok({ taskId: "qa-test" });
  }
  if (url.pathname.endsWith("recordInfo"))
    return ok({
      taskId: "qa-test",
      model,
      state: "success",
      resultJson: JSON.stringify({
        resultUrls: Array(model.endsWith("separation") ? 3 : 1).fill(
          "https://tempfile.aiquickdraw.com/track.wav",
        ),
      }),
    });
  throw Error("Unexpected network request");
};
