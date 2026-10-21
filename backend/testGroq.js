require("dotenv").config();

async function testAI() {
    try {

        const Groq = require("groq-sdk");

        const groq = new Groq({
            apiKey: process.env.GROQ_API_KEY
        });

        const response = await groq.chat.completions.create({
            model: "openai/gpt-oss-20b",
            messages: [
                {
                    role: "user",
                    content: "Give me one Java interview question."
                }
            ]
        });

        console.log("Groq Response:");
        console.log(
            response.choices[0]?.message?.content || ""
        );

    } catch (error) {

        console.log("Groq Error:");
        console.log(error.message);

    }
}

testAI();