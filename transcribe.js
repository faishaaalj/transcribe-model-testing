const { AzureOpenAI } = require("openai");
const Mic = require("mic");
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");

//Configuration Azure OpenAI
const endpoint = `${process.env.AZURE_OPENAI_ENDPOINT}`
const apiKey = `${process.env.AZURE_OPENAI_API_KEY}`
const deploymentName = "gpt-4o-transcribe"; 
const apiVersion = "2025-03-01-preview"; //latest version

const client = new AzureOpenAI({
  endpoint,
  apiKey,
  apiVersion,
  deployment: deploymentName,
});

// Recorder configuration
const outputFile = path.join(__dirname, "recording.wav");
const convertedFile = path.join(__dirname, "converted_recording.wav");
const micInstance = Mic({
  rate: 16000,
  channels: 1,
  device: "Microphone Array (Realtek(R) Audio)",
  fileType: "wav",
  debug: true,
});

const micInputStream = micInstance.getAudioStream();
const outputStream = fs.createWriteStream(outputFile);

async function convertAndTranscribe(originalFile, convertedFile) {
  return new Promise((resolve, reject) => {
    exec(
      `ffmpeg -i "${originalFile}" -ar 16000 -ac 1 -c:a pcm_s16le -sample_fmt s16 "${convertedFile}" -y`,
      (err) => {
        if (err) reject(err);
        else resolve();
      }
    );
  });
}

async function recordAndTranscribe() {
  try {
    console.log("Merekam audio dari mikrofon... Tekan Ctrl+C untuk berhenti.");

    micInstance.start();
    micInputStream.pipe(outputStream);

    micInputStream.on("error", (error) => {
      console.error("Error perekaman:", error.message);
      outputStream.close();
      process.exit(1);
    });

    micInputStream.on("data", (data) => {
      console.log("Data audio diterima, ukuran:", data.length, "bytes");
    });

    setTimeout(async () => {
      micInstance.stop();
      outputStream.close();
      console.log("Perekaman selesai. File disimpan di:", outputFile);
      console.log("Ukuran file:", fs.statSync(outputFile).size, "bytes");

      if (fs.statSync(outputFile).size === 0) {
        console.error("File audio kosong (0 KB). Periksa izin mikrofon atau perangkat.");
        return;
      }

      await convertAndTranscribe(outputFile, convertedFile);
      console.log("File dikonversi ke:", convertedFile);
      console.log("Ukuran file yang dikonversi:", fs.statSync(convertedFile).size, "bytes");

      await transcribeAudio(convertedFile);
      fs.unlinkSync(outputFile);
    }, 5000);

    process.on("SIGINT", async () => {
      micInstance.stop();
      outputStream.close();
      console.log("Perekaman dihentikan secara manual.");
      console.log("Ukuran file:", fs.statSync(outputFile).size, "bytes");

      if (fs.statSync(outputFile).size === 0) {
        console.error("File audio kosong (0 KB). Periksa izin mikrofon atau perangkat.");
        return;
      }

      await convertAndTranscribe(outputFile, convertedFile);
      console.log("File dikonversi ke:", convertedFile);
      console.log("Ukuran file yang dikonversi:", fs.statSync(convertedFile).size, "bytes");

      await transcribeAudio(convertedFile);
      fs.unlinkSync(outputFile);
    });
  } catch (error) {
    console.error("Error inisialisasi perekaman:", error.message);
  }
}

async function transcribeAudio(filePath) {
  try {
    if (!fs.existsSync(filePath)) {
      throw new Error("File audio tidak ditemukan!");
    }

    console.log("Mengirim file untuk transkripsi...");
    console.log("Endpoint:", endpoint);
    console.log("Deployment Name:", deploymentName);
    console.log("API Version:", apiVersion);

    const audioFile = fs.createReadStream(filePath);

    const transcription = await client.audio.transcriptions.create({
      model: deploymentName,
      file: audioFile,
      response_format: "json",
    });

    console.log("Transkripsi:", transcription.text);

    console.log("Data transkripsi lengkap:", JSON.stringify(transcription, null, 2));

    fs.unlinkSync(filePath);
    console.log("File audio sementara dihapus.");
  } catch (error) {
    console.error("Error saat transkripsi:", error.message);
    if (error.response) {
      console.error("Status Kode:", error.response.status);
      console.error("Detail Error:", error.response.data);
    }
  }
}

recordAndTranscribe();