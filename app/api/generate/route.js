
export const runtime = "nodejs";

export async function POST(request) {
  try {
    const { image, prompt } = await request.json();

    if (!image || !prompt) {
      return Response.json(
        { error: "Image and prompt are required." },
        { status: 400 }
      );
    }

    const token = process.env.HF_TOKEN;

    if (!token) {
      return Response.json(
        { error: "Hugging Face token is missing." },
        { status: 500 }
      );
    }

    const response = await fetch(
      "https://router.huggingface.co/hf-inference/models/Tbill7787/wan2-2-i2v-v3jm",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputs: image,
          parameters: {
            prompt: prompt,
          },
        }),
      }
    );

    if (!response.ok) {
      const error = await response.text();

      return Response.json(
        { error: error || "Video generation failed." },
        { status: response.status }
      );
    }

    const video = await response.blob();

    return new Response(video, {
      headers: {
        "Content-Type": video.type || "video/mp4",
        "Content-Disposition": "inline",
        "Cache-Control": "no-store",
      },
    });

  } catch (error) {
    return Response.json(
      { error: error.message || "Something went wrong." },
      { status: 500 }
    );
  }
}
