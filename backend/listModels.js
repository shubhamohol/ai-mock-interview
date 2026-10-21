require("dotenv").config();

async function listModels() {
    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`
        );

        const data = await response.json();

        if (!response.ok) {
            console.log("Gemini Error:");
            console.log(JSON.stringify(data, null, 2));
            return;
        }

        console.log("Models that support generateContent:\n");

        data.models
            .filter(model =>
                model.supportedGenerationMethods?.includes("generateContent")
            )
            .forEach(model => {
                console.log(model.name);
            });

    } catch (error) {
        console.log("Error:", error.message);
    }
}

listModels();