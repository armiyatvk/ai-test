import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import {GoogleGenerativeAI} from "@google/generative-ai";

dotenv.config();
const app = express();
app.use(cors({origin: "http://localhost:5173"}));
app.use(express.json());
const upload = multer({storage: multer.memoryStorage()});

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
const textModel = genAI.getGenerativeModel({model: "gemini-2.0-flash"});
const visionModel = genAI.getGenerativeModel({model: "gemini-2.0-flash"});

app.post("/chat", async (req, res) => {
  const {message} = req.body;
  const result = await textModel.generateContent(`Helpful trades assistant:\n${message}`);
  res.json({reply: result.response.text()});
});

// app.post("/translate", async (req, res) => {
//   const {message} = req.body;
//   const result = await textModel.generateContent(`Translate naturally between Persian and English:\n${message}`);
//   res.json({translation: result.response.text()});
// });

app.post("/translate", async (req, res) => {
  try {
    const {message, direction} = req.body;
    // direction can be "auto", "toEnglish", or "toPersian"

    let prompt;

    if (direction === "toEnglish") {
      prompt = `Translate this sentence into natural English:\n${message}`;
    } else if (direction === "toPersian") {
      prompt = `Translate this sentence into natural Persian (Farsi):\n${message}`;
    } else {
      // auto-detect language and switch
      prompt = `If the text below is Persian, translate it into English. 
      If it is English, translate it into Persian. 
      Keep tone and meaning natural:\n${message}`;
    }

    const result = await textModel.generateContent(prompt);
    res.json({translation: result.response.text()});
  } catch (err) {
    console.error(err);
    res.status(500).json({error: "Translation failed"});
  }
});

app.post("/photo-help", upload.single("image"), async (req, res) => {
  try {
    console.log("📸 Received file:", req.file?.originalname, req.file?.mimetype, req.file?.size);
    console.log("📝 Description:", req.body.description);

    const imgBase64 = req.file.buffer.toString("base64");

    const result = await visionModel.generateContent([
      "Describe what you see in this image.",
      {
        inlineData: {
          mimeType: req.file.mimetype,
          data: imgBase64,
        },
      },
    ]);

    const output = result.response.text() || "No visible objects detected.";
    res.json({analysis: output});
  } catch (err) {
    console.error(err);
    res.status(500).json({error: "AI description failed"});
  }
});

app.listen(3000, () => console.log("✅ Server running on http://localhost:3000"));
